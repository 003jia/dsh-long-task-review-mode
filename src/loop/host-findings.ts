import { z } from 'zod'

export const coverageExemptionsSchema = z.array(z.object({
  literal: z.string().trim().min(1).max(200),
  reason: z.string().trim().min(1).max(200),
}).strict()).max(8)

export const hostFindingSchema = z.object({
  code: z.enum(['failing-receipt','stub','deferral','todo','clause-literals','coverage-exemption','test-guard']),
  level: z.enum(['block','review','info']),
  text: z.string(),
})

export type HostFinding = z.infer<typeof hostFindingSchema>
export type CoverageExemptions = z.infer<typeof coverageExemptionsSchema>
