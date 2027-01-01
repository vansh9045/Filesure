import { describe, expect, it } from 'vitest'
import { renderToString } from 'react-dom/server'
import { FilingRegister } from '../../src/components/dashboard/FilingRegister'
import { filterFilingRegister } from '../../src/utils/filingRegister'
import {
  getFinancialSeries,
  normalizeFilings,
} from '../../src/services/filingService'
import type { FilingRecord, NormalizedFiling } from '../../src/types/filing'

function generate(size: number): FilingRecord[] {
  return Array.from({ length: size }, (_, index) => ({
    id: `L${String(index).padStart(6, '0')}`,
    form: 'Accounts',
    filed: `2025-10-${String((index % 28) + 1).padStart(2, '0')}`,
    financial_year: '2024-25',
    unit: 'lakhs',
    revenue: 100 + (index % 10),
    profit: 10 + (index % 5),
  }))
}

function generateNormalized(size: number): NormalizedFiling[] {
  return normalizeFilings(generate(size))
}

describe('large dataset processing and rendering', () => {
  it('processes 1,000 filings within a practical threshold', () => {
    const start = performance.now()
    const normalized = generateNormalized(1_000)
    getFinancialSeries(normalized)
    const duration = performance.now() - start
    expect(duration).toBeLessThan(1_000)
  })

  it('processes 10,000 filings within a practical threshold', () => {
    const start = performance.now()
    const normalized = generateNormalized(10_000)
    getFinancialSeries(normalized)
    const duration = performance.now() - start
    expect(duration).toBeLessThan(5_000)
  })

  it('searches and filters 10,000 filings within a practical threshold', () => {
    const filings = generateNormalized(10_000)
    const start = performance.now()
    const result = filterFilingRegister(filings, 'L009', '2024-25', 'Financial', 'desc')
    const duration = performance.now() - start
    expect(result.length).toBeGreaterThan(0)
    expect(duration).toBeLessThan(500)
  })

  it('renders 1,000 filing records through server rendering', () => {
    const filings = generateNormalized(1_000)
    const start = performance.now()
    const html = renderToString(<FilingRegister filings={filings} />)
    const duration = performance.now() - start
    expect(html.length).toBeGreaterThan(100_000)
    expect(duration).toBeLessThan(5_000)
  })

  it('renders 10,000 filing records through server rendering', () => {
    const filings = generateNormalized(10_000)
    const start = performance.now()
    const html = renderToString(<FilingRegister filings={filings} />)
    const duration = performance.now() - start
    expect(html.length).toBeGreaterThan(1_000_000)
    expect(duration).toBeLessThan(30_000)
  }, 35_000)
})
