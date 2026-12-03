import { app } from './app.js';
import { env } from './config/env.js';
import { EmailService } from './services/email.service.js';

const server = app.listen(env.PORT, () => {
  console.log(`[SkillBridge API] Server running in ${env.NODE_ENV} mode on port ${env.PORT}`);
  console.log(`[SkillBridge API] Trusted Frontend Origin: ${env.APP_FRONTEND_URL}`);
  if (EmailService.isConfigured()) {
    console.log(`[SkillBridge API] Email Service: Live SMTP active (${env.SMTP_HOST}:${env.SMTP_PORT})`);
  } else {
    console.warn('[SkillBridge API] Email Service: Local Dev Demo Console Fallback (SMTP credentials not loaded)');
  }
});

process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
  });
});
