import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

async function verifySmtp() {
  const host = env.SMTP_HOST;
  const port = env.SMTP_PORT;
  const user = env.SMTP_USER;
  const pass = env.SMTP_PASS;
  const from = env.SMTP_FROM;

  if (!host || !user || !pass) {
    console.log('SMTP_NOT_CONFIGURED: Missing SMTP_HOST, SMTP_USER, or SMTP_PASS');
    process.exit(1);
  }

  console.log(`Testing SMTP handshake -> cwd=${process.cwd()}, host=${host}, port=${port}, secure=${port === 465}, hasUser=${Boolean(user)}, hasPass=${Boolean(pass)}, hasFrom=${Boolean(from)}`);
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  try {
    await transporter.verify();
    console.log('✓ SMTP_VERIFY_SUCCESS: Brevo SMTP connection & authentication verified!');
  } catch (err: any) {
    console.error('✗ SMTP_VERIFY_FAILED:', err?.message || err);
    process.exit(1);
  }
}

verifySmtp();
