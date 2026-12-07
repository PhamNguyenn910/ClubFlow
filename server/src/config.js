import { resolve } from 'node:path';
import { z } from 'zod';

const settings = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(3001),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  JWT_SECRET: z
    .string()
    .trim()
    .min(1)
    .refine((value) => value !== '<replace-with-random-secret>'),
  UPLOAD_DIR: z
    .string()
    .min(1)
    .default('./uploads')
    .transform((value) => resolve(value)),
  DEMO_NOW: z.iso.datetime({ offset: true }).optional(),
  DEMO_CLOCK: z.enum(['step', 'fixed']).default('step'),
});

export function loadConfig() {
  try {
    process.loadEnvFile('.env');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  const result = settings.safeParse(process.env);
  if (!result.success) {
    const keys = result.error.issues.map((issue) => issue.path.join('.'));
    throw new Error('Invalid environment settings: ' + keys.join(', '));
  }
  return result.data;
}
