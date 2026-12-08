import dns from 'node:dns';
import { PrismaClient } from '@prisma/client';
import { env } from './env.js';

// Prefer IPv4 DNS resolution on Windows dual-stack networks to prevent Neon IPv6 timeouts
dns.setDefaultResultOrder('ipv4first');

function buildOptimizedDatabaseUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.hostname.includes('-pooler') || parsed.hostname.includes('pooler.') || parsed.port === '6543') {
      if (!parsed.searchParams.has('pgbouncer') && (parsed.hostname.includes('-pooler') || parsed.port === '6543')) {
        parsed.searchParams.set('pgbouncer', 'true');
      }
      if (!parsed.searchParams.has('pool_timeout')) {
        parsed.searchParams.set('pool_timeout', '30');
      }
    }
    if (!parsed.searchParams.has('connect_timeout')) {
      parsed.searchParams.set('connect_timeout', '30');
    }
    return parsed.toString();
  } catch {
    return rawUrl;
  }
}

declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

export const prisma =
  global.__prisma ||
  new PrismaClient({
    datasources: {
      db: {
        url: buildOptimizedDatabaseUrl(env.DATABASE_URL),
      },
    },
    log: env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

function isTransientNeonError(err: any): boolean {
  const code = err?.code;
  const msg = typeof err?.message === 'string' ? err.message : '';
  return (
    code === 'P1001' ||
    code === 'P1002' ||
    code === 'P1017' ||
    msg.includes('Server has closed the connection') ||
    msg.includes("Can't reach database") ||
    msg.includes('ECONNRESET') ||
    msg.includes('ETIMEDOUT') ||
    msg.includes('Connection terminated unexpectedly')
  );
}

// Automatically wake Neon PostgreSQL and retry transient idle-socket drops once
if (!global.__prisma) {
  prisma.$use(async (params, next) => {
    try {
      return await next(params);
    } catch (err) {
      if (isTransientNeonError(err)) {
        await new Promise((r) => setTimeout(r, 800));
        return await next(params);
      }
      throw err;
    }
  });
}

if (env.NODE_ENV !== 'production') {
  global.__prisma = prisma;
}

export async function verifyDatabaseConnection(retries = 2): Promise<{ ok: boolean; latencyMs: number; error?: string }> {
  const start = Date.now();
  for (let attempt = 1; attempt <= retries + 1; attempt++) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      return { ok: true, latencyMs: Date.now() - start };
    } catch (err: any) {
      if (attempt <= retries) {
        await new Promise((r) => setTimeout(r, 1000));
        continue;
      }
      return {
        ok: false,
        latencyMs: Date.now() - start,
        error: err?.message || String(err),
      };
    }
  }
  return { ok: false, latencyMs: Date.now() - start, error: 'Unknown database error' };
}
