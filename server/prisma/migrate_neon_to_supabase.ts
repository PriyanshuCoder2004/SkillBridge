import dns from 'node:dns';
import net from 'node:net';
import tls from 'node:tls';
import path from 'node:path';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

dns.setDefaultResultOrder('ipv4first');

dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config();

function withPoolerParams(rawUrl: string): string {
  try {
    const u = new URL(rawUrl);
    if (u.hostname.includes('-pooler') || u.hostname.includes('pooler.') || u.port === '6543') {
      if (!u.searchParams.has('pgbouncer') && (u.hostname.includes('-pooler') || u.port === '6543')) {
        u.searchParams.set('pgbouncer', 'true');
      }
      if (!u.searchParams.has('pool_timeout')) u.searchParams.set('pool_timeout', '30');
    }
    if (!u.searchParams.has('connect_timeout')) u.searchParams.set('connect_timeout', '30');
    return u.toString();
  } catch {
    return rawUrl;
  }
}

function stripNullJson(rows: any[], jsonKeys: string[]) {
  if (jsonKeys.length === 0) return rows;
  return rows.map((row) => {
    const copy = { ...row };
    for (const k of jsonKeys) {
      if (copy[k] === null) delete copy[k];
    }
    return copy;
  });
}

async function copyTable(
  label: string,
  fetchFn: () => Promise<any[]>,
  insertBatchFn: (batch: any[]) => Promise<{ count: number }>,
  countTargetFn: () => Promise<number>,
  jsonKeys: string[] = []
) {
  const rows = await fetchFn();
  const sanitized = stripNullJson(rows, jsonKeys);

  const batchSize = 150;
  for (let i = 0; i < sanitized.length; i += batchSize) {
    const batch = sanitized.slice(i, i + batchSize);
    await insertBatchFn(batch);
  }

  const targetCount = await countTargetFn();
  const match = targetCount >= rows.length ? 'OK' : 'MISMATCH';
  console.log(`  [${match}] ${label.padEnd(26)} Neon=${String(rows.length).padStart(4)} | Supabase=${String(targetCount).padStart(4)}`);
}

async function resolveViaGoogleDns(hostname: string): Promise<string> {
  const resolver = new dns.Resolver();
  resolver.setServers(['8.8.8.8', '1.1.1.1']);
  return new Promise((resolve, reject) => {
    resolver.resolve4(hostname, (err, addresses) => {
      if (err || !addresses?.length) return reject(err || new Error(`Could not resolve ${hostname}`));
      resolve(addresses[0]);
    });
  });
}

async function createPgTlsTunnel(rawUrl: string): Promise<{ url: string; close: () => void }> {
  const parsed = new URL(rawUrl);
  const remoteHost = parsed.hostname;
  const remotePort = Number(parsed.port || '5432');
  const remoteIp = await resolveViaGoogleDns(remoteHost);

  const server = net.createServer((clientSock) => {
    const rawUpstream = net.connect({ host: remoteIp, port: remotePort });
    let bufferQueue: Buffer[] = [];
    let upgraded = false;

    const failClose = () => {
      clientSock.destroy();
      rawUpstream.destroy();
    };
    clientSock.on('error', failClose);
    rawUpstream.on('error', failClose);

    clientSock.on('data', (chunk) => {
      if (!upgraded) bufferQueue.push(chunk);
    });

    rawUpstream.once('connect', () => {
      // PostgreSQL SSLRequest packet: length 8, code 80877103
      const sslReq = Buffer.from([0x00, 0x00, 0x00, 0x08, 0x04, 0xd2, 0x16, 0x2f]);
      rawUpstream.write(sslReq);
    });

    rawUpstream.once('data', (resp) => {
      if (resp[0] !== 0x53) {
        failClose();
        return;
      }
      const tlsSock = tls.connect({
        socket: rawUpstream,
        servername: remoteHost,
        rejectUnauthorized: true,
      });
      tlsSock.on('error', failClose);
      tlsSock.once('secureConnect', () => {
        upgraded = true;
        for (const pending of bufferQueue) tlsSock.write(pending);
        bufferQueue = [];
        clientSock.pipe(tlsSock);
        tlsSock.pipe(clientSock);
      });
    });
  });

  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address() as net.AddressInfo;

  const localUrl = new URL(rawUrl);
  localUrl.hostname = '127.0.0.1';
  localUrl.port = String(addr.port);
  localUrl.searchParams.set('sslmode', 'disable');
  localUrl.searchParams.delete('channel_binding');

  return {
    url: localUrl.toString(),
    close: () => server.close(),
  };
}

async function main() {
  const sourceUrl = process.env.SOURCE_DATABASE_URL || process.env.DATABASE_URL;
  const targetUrl = process.env.TARGET_DATABASE_URL;

  if (!sourceUrl) {
    throw new Error('Missing SOURCE_DATABASE_URL (or DATABASE_URL) for Neon source database.');
  }
  if (!targetUrl) {
    throw new Error(
      'Missing TARGET_DATABASE_URL. Pass your Supabase Session Pooler connection string via $env:TARGET_DATABASE_URL="..."'
    );
  }
  if (sourceUrl === targetUrl) {
    throw new Error('SOURCE_DATABASE_URL and TARGET_DATABASE_URL cannot be identical.');
  }

  let source = new PrismaClient({ datasources: { db: { url: withPoolerParams(sourceUrl) } } });
  const target = new PrismaClient({ datasources: { db: { url: withPoolerParams(targetUrl) } } });
  let tunnel: { url: string; close: () => void } | null = null;

  try {
    console.log('[Migrate] Verifying source (Neon) & target (Supabase) connections...');
    try {
      await source.$queryRaw`SELECT 1`;
    } catch {
      console.log('[Migrate] OS DNS failed for Neon; opening 8.8.8.8 TLS tunnel...');
      await source.$disconnect().catch(() => {});
      tunnel = await createPgTlsTunnel(sourceUrl);
      source = new PrismaClient({ datasources: { db: { url: withPoolerParams(tunnel.url) } } });
      await source.$queryRaw`SELECT 1`;
    }
    await target.$queryRaw`SELECT 1`;
    console.log('[Migrate] Both connections active. Copying all tables in dependency order...\n');

    await copyTable('College', () => source.college.findMany(), (d) => target.college.createMany({ data: d, skipDuplicates: true }), () => target.college.count());
    await copyTable('Department', () => source.department.findMany(), (d) => target.department.createMany({ data: d, skipDuplicates: true }), () => target.department.count());
    await copyTable('Course', () => source.course.findMany(), (d) => target.course.createMany({ data: d, skipDuplicates: true }), () => target.course.count());
    await copyTable('SkillCategory', () => source.skillCategory.findMany(), (d) => target.skillCategory.createMany({ data: d, skipDuplicates: true }), () => target.skillCategory.count());
    await copyTable('Skill', () => source.skill.findMany(), (d) => target.skill.createMany({ data: d, skipDuplicates: true }), () => target.skill.count());
    await copyTable('CareerRole', () => source.careerRole.findMany(), (d) => target.careerRole.createMany({ data: d, skipDuplicates: true }), () => target.careerRole.count());
    await copyTable('RoleSkillRequirement', () => source.roleSkillRequirement.findMany(), (d) => target.roleSkillRequirement.createMany({ data: d, skipDuplicates: true }), () => target.roleSkillRequirement.count());
    await copyTable('CourseSkillMapping', () => source.courseSkillMapping.findMany(), (d) => target.courseSkillMapping.createMany({ data: d, skipDuplicates: true }), () => target.courseSkillMapping.count());

    await copyTable('User', () => source.user.findMany(), (d) => target.user.createMany({ data: d, skipDuplicates: true }), () => target.user.count());
    await copyTable('EmailVerificationToken', () => source.emailVerificationToken.findMany(), (d) => target.emailVerificationToken.createMany({ data: d, skipDuplicates: true }), () => target.emailVerificationToken.count());
    await copyTable('RefreshToken', () => source.refreshToken.findMany(), (d) => target.refreshToken.createMany({ data: d, skipDuplicates: true }), () => target.refreshToken.count());
    await copyTable('PasswordResetToken', () => source.passwordResetToken.findMany(), (d) => target.passwordResetToken.createMany({ data: d, skipDuplicates: true }), () => target.passwordResetToken.count());
    await copyTable('AuditLog', () => source.auditLog.findMany(), (d) => target.auditLog.createMany({ data: d, skipDuplicates: true }), () => target.auditLog.count(), ['metadata']);
    await copyTable('InAppNotification', () => source.inAppNotification.findMany(), (d) => target.inAppNotification.createMany({ data: d, skipDuplicates: true }), () => target.inAppNotification.count());

    await copyTable('StudentProfile', () => source.studentProfile.findMany(), (d) => target.studentProfile.createMany({ data: d, skipDuplicates: true }), () => target.studentProfile.count());
    await copyTable('CompanyProfile', () => source.companyProfile.findMany(), (d) => target.companyProfile.createMany({ data: d, skipDuplicates: true }), () => target.companyProfile.count());
    await copyTable('AcademicianProfile', () => source.academicianProfile.findMany(), (d) => target.academicianProfile.createMany({ data: d, skipDuplicates: true }), () => target.academicianProfile.count(), ['qualifications', 'coursesTaught', 'externalProfiles']);
    await copyTable('CollegeAdminProfile', () => source.collegeAdminProfile.findMany(), (d) => target.collegeAdminProfile.createMany({ data: d, skipDuplicates: true }), () => target.collegeAdminProfile.count());
    await copyTable('AdviseeAssignment', () => source.adviseeAssignment.findMany(), (d) => target.adviseeAssignment.createMany({ data: d, skipDuplicates: true }), () => target.adviseeAssignment.count());

    await copyTable('StudentSelfReportedSkill', () => source.studentSelfReportedSkill.findMany(), (d) => target.studentSelfReportedSkill.createMany({ data: d, skipDuplicates: true }), () => target.studentSelfReportedSkill.count());
    await copyTable('StudentSkillScore', () => source.studentSkillScore.findMany(), (d) => target.studentSkillScore.createMany({ data: d, skipDuplicates: true }), () => target.studentSkillScore.count());
    await copyTable('PortfolioItem', () => source.portfolioItem.findMany(), (d) => target.portfolioItem.createMany({ data: d, skipDuplicates: true }), () => target.portfolioItem.count());
    await copyTable('Document', () => source.document.findMany(), (d) => target.document.createMany({ data: d, skipDuplicates: true }), () => target.document.count());

    await copyTable('LearningResource', () => source.learningResource.findMany(), (d) => target.learningResource.createMany({ data: d, skipDuplicates: true }), () => target.learningResource.count());
    await copyTable('ResourceSkillMapping', () => source.resourceSkillMapping.findMany(), (d) => target.resourceSkillMapping.createMany({ data: d, skipDuplicates: true }), () => target.resourceSkillMapping.count());
    await copyTable('StudentLearningProgress', () => source.studentLearningProgress.findMany(), (d) => target.studentLearningProgress.createMany({ data: d, skipDuplicates: true }), () => target.studentLearningProgress.count());

    await copyTable('Assessment', () => source.assessment.findMany(), (d) => target.assessment.createMany({ data: d, skipDuplicates: true }), () => target.assessment.count());
    await copyTable('QuestionBank', () => source.questionBank.findMany(), (d) => target.questionBank.createMany({ data: d, skipDuplicates: true }), () => target.questionBank.count(), ['options']);
    await copyTable('AssessmentAttempt', () => source.assessmentAttempt.findMany(), (d) => target.assessmentAttempt.createMany({ data: d, skipDuplicates: true }), () => target.assessmentAttempt.count());
    await copyTable('AttemptSkillScore', () => source.attemptSkillScore.findMany(), (d) => target.attemptSkillScore.createMany({ data: d, skipDuplicates: true }), () => target.attemptSkillScore.count());
    await copyTable('QuestionResponse', () => source.questionResponse.findMany(), (d) => target.questionResponse.createMany({ data: d, skipDuplicates: true }), () => target.questionResponse.count());

    await copyTable('Opportunity', () => source.opportunity.findMany(), (d) => target.opportunity.createMany({ data: d, skipDuplicates: true }), () => target.opportunity.count());
    await copyTable('OpportunityRequiredSkill', () => source.opportunityRequiredSkill.findMany(), (d) => target.opportunityRequiredSkill.createMany({ data: d, skipDuplicates: true }), () => target.opportunityRequiredSkill.count());
    await copyTable('OpportunityBookmark', () => source.opportunityBookmark.findMany(), (d) => target.opportunityBookmark.createMany({ data: d, skipDuplicates: true }), () => target.opportunityBookmark.count());

    await copyTable('Application', () => source.application.findMany(), (d) => target.application.createMany({ data: d, skipDuplicates: true }), () => target.application.count());
    await copyTable('ApplicationStatusHistory', () => source.applicationStatusHistory.findMany(), (d) => target.applicationStatusHistory.createMany({ data: d, skipDuplicates: true }), () => target.applicationStatusHistory.count());
    await copyTable('InterviewSchedule', () => source.interviewSchedule.findMany(), (d) => target.interviewSchedule.createMany({ data: d, skipDuplicates: true }), () => target.interviewSchedule.count());
    await copyTable('DocumentConsentGrant', () => source.documentConsentGrant.findMany(), (d) => target.documentConsentGrant.createMany({ data: d, skipDuplicates: true }), () => target.documentConsentGrant.count());

    await copyTable('CollaborationProgram', () => source.collaborationProgram.findMany(), (d) => target.collaborationProgram.createMany({ data: d, skipDuplicates: true }), () => target.collaborationProgram.count());
    await copyTable('ExpressionOfInterest', () => source.expressionOfInterest.findMany(), (d) => target.expressionOfInterest.createMany({ data: d, skipDuplicates: true }), () => target.expressionOfInterest.count());

    await copyTable('MentorshipLog', () => source.mentorshipLog.findMany(), (d) => target.mentorshipLog.createMany({ data: d, skipDuplicates: true }), () => target.mentorshipLog.count());
    await copyTable('ProjectMilestone', () => source.projectMilestone.findMany(), (d) => target.projectMilestone.createMany({ data: d, skipDuplicates: true }), () => target.projectMilestone.count(), ['deliverables']);
    await copyTable('AcademicInquiry', () => source.academicInquiry.findMany(), (d) => target.academicInquiry.createMany({ data: d, skipDuplicates: true }), () => target.academicInquiry.count());

    console.log('\n[Migrate] Exact Neon -> Supabase data migration completed!');
  } finally {
    await source.$disconnect().catch(() => {});
    await target.$disconnect().catch(() => {});
    tunnel?.close();
  }
}

main().catch((err) => {
  console.error('[Migrate] Error:', err);
  process.exit(1);
});
