import { z } from 'zod';

export const ingestSchema = z.object({
  commitSha: z.string({ required_error: 'commitSha is required' }).trim().min(1, 'commitSha is required'),
  branch: z.string().trim().min(1).optional(),
  results: z.array(z.object({
    testName: z.string({ required_error: 'testName is required' }).trim().min(1, 'testName is required'),
    status: z.enum(['pass', 'fail'], { invalid_type_error: 'status must be pass or fail' }),
    durationMs: z.number().nonnegative().optional()
  })).min(1, 'results must be a non-empty array')
});

export const quarantineSchema = z.object({
  quarantined: z.boolean({ invalid_type_error: 'quarantined must be a boolean' })
});

export function validate(schema) {
  return (req, res, next) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      const first = parsed.error.errors[0];
      return res.status(400).json({
        error: { code: 400, message: first?.message || 'Invalid request' }
      });
    }
    req.body = parsed.data;
    next();
  };
}
