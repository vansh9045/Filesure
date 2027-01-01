import { z } from 'zod'

export const filingSchema = z
  .object({
    id: z.string().trim().min(1),
    form: z.string().trim().min(1),
    filed: z.string().trim().min(1),
    financial_year: z.string().nullable(),
    unit: z.enum(['rupees', 'lakhs', 'crores']).optional(),
    revenue: z.number().optional(),
    profit: z.number().optional(),
    directors: z.array(z.string()).optional(),
    capital_inr: z.number().optional(),
    shareholders: z.number().optional(),
    shares: z.number().optional(),
    raised_inr: z.number().optional(),
    lender: z.string().optional(),
    amount_inr: z.number().optional(),
    name: z.string().optional(),
    note: z.string().optional(),
  })
  .passthrough()

export const datasetSchema = z.object({
  company: z.string().trim().min(1),
  filings: z.array(filingSchema),
  note: z.string().optional(),
})
