import { app } from './app.js';
import { env } from './config/env.js';
import { prisma, verifyDatabaseConnection } from './config/prisma.js';
import { EmailService } from './services/email.service.js';

const server = app.listen(env.PORT, async () => {
  console.log(`[SkillBridge API] Server running in ${env.NODE_ENV} mode on port ${env.PORT}`);
  console.log(`[SkillBridge API] Trusted Frontend Origin: ${env.APP_FRONTEND_URL}`);
  if (EmailService.isConfigured()) {
    console.log(`[SkillBridge API] Email Service: Live SMTP active (${env.SMTP_HOST}:${env.SMTP_PORT})`);
  } else {
    console.warn('[SkillBridge API] Email Service: Local Dev Demo Console Fallback (SMTP credentials not loaded)');
  }

  const dbCheck = await verifyDatabaseConnection(2);
  if (dbCheck.ok) {
    console.log(`[SkillBridge API] Database: PostgreSQL connected (${dbCheck.latencyMs}ms)`);
  } else {
    console.error(`[SkillBridge API] Database: Connection failed — ${dbCheck.error}`);
  }
});

process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(async () => {
    await prisma.$disconnect().catch(() => {});
    console.log('HTTP server closed');
  });
});
