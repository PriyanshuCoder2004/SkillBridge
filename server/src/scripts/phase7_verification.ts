import http from 'http';
import assert from 'node:assert/strict';
import { app } from '../app.js';
import { prisma } from '../config/prisma.js';

interface TestResult {
  name: string;
  passed: boolean;
  detail?: string;
}

async function runPhase7Verification() {
  console.log('======================================================================');
  console.log('SKILLBRIDGE PHASE 7: HARDENING, SECURITY & E2E ACCEPTANCE VERIFICATION');
  console.log('======================================================================\n');

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const address = server.address();
  if (!address || typeof address === 'string') {
    throw new Error('Failed to bind ephemeral HTTP port for Phase 7 verification.');
  }
  const baseUrl = `http://127.0.0.1:${address.port}/api/v1`;
  console.log(`[Harness] Ephemeral API bound at ${baseUrl}\n`);

  const results: TestResult[] = [];
  const createdTempIds: {
    draftQuestionId?: string;
    attemptId?: string;
    studentUserId?: string;
  } = {};

  async function testCase(name: string, fn: () => Promise<string | void>) {
    try {
      const detail = await fn();
      results.push({ name, passed: true, detail: detail || undefined });
      console.log(`  [PASS] ${name}${detail ? ` — ${detail}` : ''}`);
    } catch (err: any) {
      results.push({ name, passed: false, detail: err?.message || String(err) });
      console.error(`  [FAIL] ${name} — ${err?.message || err}`);
    }
  }

  async function loginAs(email: string, password: string): Promise<string> {
    const res = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const json: any = await res.json();
    assert.equal(res.status, 200, `Login failed for ${email}: ${JSON.stringify(json)}`);
    assert.ok(json.data?.accessToken, `No accessToken returned for ${email}`);
    return json.data.accessToken;
  }

  let studentToken = '';
  let company1Token = '';
  let company2Token = '';
  let facultyToken = '';
  let adminToken = '';

  try {
    // ----------------------------------------------------------------------
    // 1. Health & Public Stats Endpoints
    // ----------------------------------------------------------------------
    await testCase('T1: Public health probe (/health) returns 200 without leaking secrets', async () => {
      const res = await fetch(`${baseUrl}/health`);
      const body: any = await res.json();
      assert.equal(res.status, 200);
      assert.equal(body.status, 'ok');
      assert.equal(Object.keys(body).length, 1, 'Public /health should only return { status: "ok" }');
      return '200 { status: "ok" }';
    });

    await testCase('T2: Public aggregate stats (/health/stats) returns live DB counts', async () => {
      const res = await fetch(`${baseUrl}/health/stats`);
      const body: any = await res.json();
      assert.equal(res.status, 200);
      assert.equal(body.success, true);
      assert.ok(body.data.departmentsCount > 0, 'Expected departmentsCount > 0');
      assert.ok(body.data.approvedQuestionsCount > 0, 'Expected approvedQuestionsCount > 0');
      return `${body.data.departmentsCount} depts, ${body.data.approvedQuestionsCount} approved questions`;
    });

    // ----------------------------------------------------------------------
    // 2. Authentication & Security Boundaries (401 / 403 / Admin block)
    // ----------------------------------------------------------------------
    await testCase('T3: Unauthenticated protected route returns HTTP 401', async () => {
      const res = await fetch(`${baseUrl}/student/profile`);
      assert.equal(res.status, 401);
      return '401 Unauthorized';
    });

    await testCase('T4: Invalid/tampered JWT token returns HTTP 401', async () => {
      const res = await fetch(`${baseUrl}/student/profile`, {
        headers: { Authorization: 'Bearer invalid.jwt.token' },
      });
      assert.equal(res.status, 401);
      return '401 Unauthorized';
    });

    await testCase('T5: Role-based logins succeed for Student, Company, Faculty, Admin', async () => {
      studentToken = await loginAs('shikhaa.nagar@apex.edu', 'Student@2026!');
      company1Token = await loginAs('sarah.jenkins@datascalesystems.io', 'Recruiter@2026!');
      company2Token = await loginAs('priya.nair@innotech.io', 'Recruiter@2026!');
      facultyToken = await loginAs('r.chandra@niet.edu', 'Faculty@2026!');
      adminToken = await loginAs('admin@niet.edu', 'Admin@SkillBridge2026!');
      return 'All 4 roles authenticated cleanly';
    });

    await testCase('T6: Cross-role route guards return HTTP 403 Forbidden', async () => {
      const r1 = await fetch(`${baseUrl}/health/diagnostic`, {
        headers: { Authorization: `Bearer ${studentToken}` },
      });
      assert.equal(r1.status, 403, 'Student must not access admin diagnostic health');

      const r2 = await fetch(`${baseUrl}/student/profile`, {
        headers: { Authorization: `Bearer ${company1Token}` },
      });
      assert.equal(r2.status, 403, 'Company must not access student profile');

      const r3 = await fetch(`${baseUrl}/company/dashboard`, {
        headers: { Authorization: `Bearer ${facultyToken}` },
      });
      assert.equal(r3.status, 403, 'Faculty must not access company dashboard');
      return '403 enforced across Student/Company/Faculty';
    });

    await testCase('T7: Cross-company opportunity applicant access returns HTTP 403', async () => {
      const company1 = await prisma.companyProfile.findFirst({
        where: { user: { email: 'sarah.jenkins@datascalesystems.io' } },
      });
      assert.ok(company1, 'Seeded Company 1 not found');
      const oppOfCompany1 = await prisma.opportunity.findFirst({
        where: { companyId: company1.id },
      });
      assert.ok(oppOfCompany1, 'No seeded opportunity found for Company 1');

      const res = await fetch(`${baseUrl}/company/opportunities/${oppOfCompany1.id}/applicants`, {
        headers: { Authorization: `Bearer ${company2Token}` },
      });
      assert.equal(res.status, 403, 'Company 2 must get 403 for Company 1 opportunity applicants');
      return 'Cross-company applicant isolation verified (403)';
    });

    await testCase('T8: Document access without student consent returns HTTP 403', async () => {
      const shikhaa = await prisma.studentProfile.findFirst({
        where: { user: { email: 'shikhaa.nagar@apex.edu' } },
      });
      assert.ok(shikhaa, 'Student Shikhaa not found');

      let doc = await prisma.document.findFirst({ where: { studentId: shikhaa.id } });
      let createdTempDoc = false;
      if (!doc) {
        doc = await prisma.document.create({
          data: {
            studentId: shikhaa.id,
            title: 'Phase 7 Verification Resume',
            documentType: 'RESUME',
            cloudinaryPublicId: 'phase7/test-doc',
            fileFormat: 'pdf',
            fileSizeBytes: 120000,
          },
        });
        createdTempDoc = true;
      }

      // Company 2 has no active consent grant on this doc -> must receive 403
      const res = await fetch(`${baseUrl}/documents/${doc.id}/access-url`, {
        headers: { Authorization: `Bearer ${company2Token}` },
      });
      assert.equal(res.status, 403, 'Expected 403 CONSENT_REQUIRED for non-consented company');

      if (createdTempDoc) {
        await prisma.document.delete({ where: { id: doc.id } });
      }
      return '403 CONSENT_REQUIRED verified';
    });

    // ----------------------------------------------------------------------
    // 3. Assessment Security, AI Fallback & Human-in-the-Loop Invariants
    // ----------------------------------------------------------------------
    await testCase('T9: Assessment start hides answer keys & unapproved AI drafts', async () => {
      const adminUser = await prisma.user.findUnique({ where: { email: 'admin@niet.edu' } });
      const dsaSkill = await prisma.skill.findFirst({ where: { name: { contains: 'Data Structures' } } });
      assert.ok(adminUser && dsaSkill, 'Admin or DSA skill missing');

      const draft = await prisma.questionBank.create({
        data: {
          assessmentId: 'asmt-cs-core',
          skillId: dsaSkill.id,
          questionText: 'Phase 7 Security Test Unapproved Question',
          options: [
            { id: 'A', text: 'Option A' },
            { id: 'B', text: 'Option B' },
            { id: 'C', text: 'Option C' },
            { id: 'D', text: 'Option D' },
          ],
          correctOptionId: 'B',
          explanation: 'Test explanation',
          difficulty: 'INTERMEDIATE',
          status: 'DRAFT_PENDING_REVIEW',
          isAiGenerated: true,
        },
      });
      createdTempIds.draftQuestionId = draft.id;

      const startRes = await fetch(`${baseUrl}/assessments/asmt-cs-core/start`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${studentToken}` },
      });
      const startJson: any = await startRes.json();
      assert.equal(startRes.status, 200);
      const questions: any[] = startJson.data?.questions || [];
      assert.ok(questions.length > 0, 'Expected approved questions');
      assert.equal(questions.some((q) => q.id === draft.id), false, 'Unapproved draft leaked to student test!');
      assert.equal(questions.some((q) => 'correctOptionId' in q || 'explanation' in q), false, 'Answer keys leaked to client!');

      // Clean up the IN_PROGRESS attempt created by start if any without responses
      if (startJson.data?.attemptId) {
        createdTempIds.attemptId = startJson.data.attemptId;
      }
      return `Verified ${questions.length} sanitized questions, 0 leaks`;
    });

    await testCase('T10: Admin diagnostic health & Student AI Gateway resilience check', async () => {
      const diagRes = await fetch(`${baseUrl}/health/diagnostic`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      assert.equal(diagRes.status, 200);
      const diagJson: any = await diagRes.json();
      assert.equal(diagJson.database?.status, 'connected');

      const aiRes = await fetch(`${baseUrl}/ai/career-chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${studentToken}`,
        },
        body: JSON.stringify({
          message: 'Briefly summarize my target role readiness.',
          history: [],
        }),
      });
      assert.equal(aiRes.status, 200);
      const aiJson: any = await aiRes.json();
      assert.ok(aiJson.data?.reply && aiJson.data.reply.length > 10, 'AI chat returned empty reply');
      return `DB connected; AI replied (${aiJson.data.isDemoFallback ? 'fallback mode' : 'live Gemini'})`;
    });
  } finally {
    // Cleanup temporary verification records
    if (createdTempIds.draftQuestionId) {
      await prisma.questionBank.delete({ where: { id: createdTempIds.draftQuestionId } }).catch(() => {});
    }
    if (createdTempIds.attemptId) {
      const att = await prisma.assessmentAttempt.findUnique({ where: { id: createdTempIds.attemptId } });
      if (att && att.status === 'IN_PROGRESS') {
        await prisma.assessmentAttempt.delete({ where: { id: att.id } }).catch(() => {});
      }
    }
    server.close();
    await prisma.$disconnect();
  }

  const failed = results.filter((r) => !r.passed);
  console.log('\n----------------------------------------------------------------------');
  console.log(`PHASE 7 VERIFICATION SUMMARY: ${results.length - failed.length}/${results.length} PASSED`);
  console.log('----------------------------------------------------------------------');

  if (failed.length > 0) {
    process.exit(1);
  }
}

runPhase7Verification().catch((err) => {
  console.error('Fatal verification error:', err);
  process.exit(1);
});
