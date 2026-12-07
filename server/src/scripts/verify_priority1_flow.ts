import assert from 'node:assert/strict';
import http from 'node:http';
import { app } from '../app.js';
import { prisma } from '../config/prisma.js';

async function req(baseUrl: string, method: string, path: string, token?: string, body?: unknown) {
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data: any = await res.json();
  return { status: res.status, data };
}

async function main() {
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const address = server.address();
  assert.ok(address && typeof address === 'object');
  const baseUrl = `http://127.0.0.1:${address.port}/api/v1`;

  let createdOppId: string | null = null;
  let createdAppId: string | null = null;

  try {
    const login = async (email: string, password: string) => {
      const res = await req(baseUrl, 'POST', '/auth/login', undefined, { email, password });
      assert.equal(res.status, 200, `Login failed for ${email}: ${JSON.stringify(res.data)}`);
      return res.data.data.accessToken as string;
    };

    const companyToken = await login('priya.nair@innotech.io', 'Recruiter@2026!');
    const adminToken = await login('admin@niet.edu', 'Admin@SkillBridge2026!');
    const studentToken = await login('shikhaa.nagar@apex.edu', 'Student@2026!');

    // 1. Company creates opportunity (with string skill names + workMode)
    const createRes = await req(baseUrl, 'POST', '/opportunities', companyToken, {
      title: 'Priority1 E2E Test Role',
      type: 'internship',
      workMode: 'Hybrid',
      stipendSalary: '₹35,000 / mo',
      description: 'Verification role for DB roundtrip.',
      skills: ['React.js', 'Node.js'],
      minCgpa: 6.5,
    });
    assert.equal(createRes.status, 201, `Create opp failed: ${JSON.stringify(createRes.data)}`);
    createdOppId = createRes.data.data.opportunity.id;
    assert.ok(createdOppId);
    assert.equal(createRes.data.data.opportunity.status, 'PENDING_APPROVAL');

    // 2. Company sees own pending opportunity via ?mine=true
    const companyList = await req(baseUrl, 'GET', '/opportunities?mine=true', companyToken);
    assert.equal(companyList.status, 200);
    assert.ok(companyList.data.data.opportunities.some((o: any) => o.id === createdOppId));

    // 3. Admin approves opportunity
    const approveRes = await req(baseUrl, 'POST', `/opportunities/${createdOppId}/approve`, adminToken, {
      remarks: 'Approved in verification test',
    });
    assert.equal(approveRes.status, 200);
    assert.equal(approveRes.data.data.opportunity.status, 'APPROVED');

    // 4. Student sees approved opportunity & applies
    const studentList = await req(baseUrl, 'GET', '/opportunities', studentToken);
    assert.equal(studentList.status, 200);
    assert.ok(studentList.data.data.opportunities.some((o: any) => o.id === createdOppId));

    const applyRes = await req(baseUrl, 'POST', '/applications', studentToken, {
      opportunityId: createdOppId,
      profileConsentGranted: true,
      disclosedProfileFields: ['academicProfile', 'diagnosticAssessments'],
      consentTextVersion: 'DPDP-2023-V1',
    });
    assert.equal(applyRes.status, 201, `Apply failed: ${JSON.stringify(applyRes.data)}`);
    createdAppId = applyRes.data.data.application.id;
    assert.ok(createdAppId);

    // 5. Company sees applicant via GET /company/applicants
    const applicantsRes = await req(baseUrl, 'GET', '/company/applicants', companyToken);
    assert.equal(applicantsRes.status, 200);
    assert.ok(applicantsRes.data.data.applications.some((a: any) => a.id === createdAppId));

    // 6. Company shortlists & schedules interview
    const shortlistRes = await req(baseUrl, 'PATCH', `/applications/${createdAppId}/status`, companyToken, {
      status: 'SHORTLISTED',
      remarks: 'Strong assessed skill profile',
    });
    assert.equal(shortlistRes.status, 200);
    assert.equal(shortlistRes.data.data.application.status, 'SHORTLISTED');

    const interviewRes = await req(baseUrl, 'POST', `/applications/${createdAppId}/interview`, companyToken, {
      scheduledAt: new Date(Date.now() + 86400000).toISOString(),
      durationMinutes: 45,
      mode: 'hybrid',
      location: 'CS Lab 4B',
      instructions: 'System design walkthrough',
    });
    assert.equal(interviewRes.status, 201);

    // 7. Student sees interview & updated status via GET /applications/my
    const myApps = await req(baseUrl, 'GET', '/applications/my', studentToken);
    assert.equal(myApps.status, 200);
    const updatedApp = myApps.data.data.applications.find((a: any) => a.id === createdAppId);
    assert.ok(updatedApp);
    assert.equal(updatedApp.status, 'INTERVIEW');
    assert.equal(updatedApp.interviews.length, 1);

    console.log('✓ ALL_PRIORITY1_POSTGRESQL_FLOWS_PASSED');
  } finally {
    if (createdAppId) {
      await prisma.application.deleteMany({ where: { id: createdAppId } });
    }
    if (createdOppId) {
      await prisma.opportunity.deleteMany({ where: { id: createdOppId } });
    }
    await prisma.$disconnect();
    server.close();
  }
}

main().catch((err) => {
  console.error('✗ PRIORITY1_FLOW_FAILED:', err);
  process.exit(1);
});
