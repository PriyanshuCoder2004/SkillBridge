import assert from 'node:assert/strict';
import http from 'node:http';
import { app } from '../app.js';
import { prisma } from '../config/prisma.js';
import { EmailService } from '../services/email.service.js';

async function requestJson(
  baseUrl: string,
  method: string,
  path: string,
  body?: unknown
): Promise<{ status: number; data: any }> {
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  return { status: res.status, data };
}

async function main() {
  const testEmail = `rohan.student.test.${Date.now()}@example.com`;
  const testPassword = 'TestUser@2026';
  const newPassword = 'UpdatedUser@2026';

  const capturedEmails: Array<{ to: string; subject: string; text: string }> = [];
  const originalSendEmail = EmailService.sendEmail.bind(EmailService);
  EmailService.sendEmail = async (payload) => {
    capturedEmails.push({ to: payload.to, subject: payload.subject, text: payload.text });
    return true;
  };

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const address = server.address();
  assert.ok(address && typeof address === 'object', 'Failed to bind test HTTP server');
  const baseUrl = `http://127.0.0.1:${address.port}/api/v1`;

  try {
    const dept = await prisma.department.findFirst();
    assert.ok(dept, 'At least one department must exist in DB');

    // 1. Register new student
    const reg = await requestJson(baseUrl, 'POST', '/auth/register/student', {
      fullName: 'Rohan Verma',
      email: testEmail,
      studentId: `2026TEST${Date.now().toString().slice(-4)}`,
      departmentId: dept.id,
      batchYear: 2026,
      password: testPassword,
    });
    assert.equal(reg.status, 201, `Expected 201 on register, got ${reg.status}: ${JSON.stringify(reg.data)}`);
    assert.equal(capturedEmails.length, 1, 'Expected 1 verification email dispatched');

    const verifyMail = capturedEmails[0];
    const otpMatch = verifyMail.subject.match(/(\d{6})/);
    assert.ok(otpMatch, `Expected 6-digit OTP in subject, got: ${verifyMail.subject}`);
    const otpCode = otpMatch[1];

    const urlMatch = verifyMail.text.match(/(https?:\/\/[^\s]+\/verify-email\?[^\s]+)/);
    assert.ok(urlMatch, 'Expected verification URL in email text');
    const verificationUrl = urlMatch[1];

    // 2. Verify using pasted full URL (simulates user pasting full URL into CheckEmailPage box)
    const verify1 = await requestJson(baseUrl, 'POST', '/auth/verify-email', {
      token: verificationUrl,
      email: testEmail,
    });
    assert.equal(verify1.status, 200, `Expected 200 on URL paste verify, got ${verify1.status}: ${JSON.stringify(verify1.data)}`);

    // 3. Verify idempotency (simulates React StrictMode double-mount or second click)
    const verify2 = await requestJson(baseUrl, 'POST', '/auth/verify-email', {
      token: otpCode,
      email: testEmail,
    });
    assert.equal(verify2.status, 200, `Expected 200 idempotent verify, got ${verify2.status}: ${JSON.stringify(verify2.data)}`);

    // 4. Wrong password must return 401 (never hijack to Shikha)
    const badLogin = await requestJson(baseUrl, 'POST', '/auth/login', {
      email: testEmail,
      password: 'WrongPassword@999',
    });
    assert.equal(badLogin.status, 401, `Expected 401 on wrong password, got ${badLogin.status}`);

    // 5. Valid login must return Rohan Verma (never Shikha!)
    const loginRes = await requestJson(baseUrl, 'POST', '/auth/login', {
      email: testEmail,
      password: testPassword,
    });
    assert.equal(loginRes.status, 200, `Expected 200 on valid login, got ${loginRes.status}: ${JSON.stringify(loginRes.data)}`);
    assert.equal(loginRes.data.data.user.fullName, 'Rohan Verma');
    assert.equal(loginRes.data.data.user.email, testEmail.toLowerCase());
    assert.equal(loginRes.data.data.user.studentProfile.readinessScore, 0);

    // 6. Forgot Password -> 6-digit reset OTP -> Reset Password -> Login with new password
    const forgotRes = await requestJson(baseUrl, 'POST', '/auth/forgot-password', { email: testEmail });
    assert.equal(forgotRes.status, 200);
    assert.equal(capturedEmails.length, 2, 'Expected reset email dispatched');

    const resetOtpMatch = capturedEmails[1].subject.match(/(\d{6})/);
    assert.ok(resetOtpMatch, `Expected 6-digit reset OTP in subject, got: ${capturedEmails[1].subject}`);
    const resetOtp = resetOtpMatch[1];

    const resetRes = await requestJson(baseUrl, 'POST', '/auth/reset-password', {
      token: resetOtp,
      email: testEmail,
      newPassword,
    });
    assert.equal(resetRes.status, 200, `Expected 200 on reset-password, got ${resetRes.status}: ${JSON.stringify(resetRes.data)}`);

    const newLoginRes = await requestJson(baseUrl, 'POST', '/auth/login', {
      email: testEmail,
      password: newPassword,
    });
    assert.equal(newLoginRes.status, 200);
    assert.equal(newLoginRes.data.data.user.fullName, 'Rohan Verma');

    console.log('✓ ALL_AUTH_OTP_AND_ISOLATION_CHECKS_PASSED');
  } finally {
    EmailService.sendEmail = originalSendEmail;
    await prisma.user.deleteMany({ where: { email: testEmail.toLowerCase() } });
    await prisma.$disconnect();
    server.close();
  }
}

main().catch((err) => {
  console.error('✗ TEST_FAILED:', err);
  process.exit(1);
});
