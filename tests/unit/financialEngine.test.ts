import { describe, expect, it } from 'vitest'
import rawDataset from '../../src/data/filings.json'
import { datasetSchema } from '../../src/schemas/filingSchema'
import {
  getDataAnomalies,
  getFinancialInsights,
  getFinancialSeries,
  getLatestFinancials,
  normalizeFilings,
} from '../../src/services/filingService'
import type { FilingRecord } from '../../src/types/filing'
import { normalizeDate } from '../../src/utils/date'
import { formatPercentOne, toLakh } from '../../src/utils/financial'

const dataset = datasetSchema.parse(rawDataset)
const normalized = normalizeFilings(dataset.filings)
const series = getFinancialSeries(normalized)

function filing(overrides: Partial<FilingRecord>): FilingRecord {
  return {
    id: 'TEST',
    form: 'Accounts',
    filed: '2025-10-30',
    financial_year: '2024-25',
    unit: 'lakhs',
    revenue: 100,
    profit: 10,
    ...overrides,
  }
}

describe('original dataset financial calculations', () => {
  it('normalizes every expected financial-year value', () => {
    const expected = [
      ['2016-17', 18.4, -3.1],
      ['2017-18', 96.4, 4.1],
      ['2018-19', 214.7, 18.2],
      ['2019-20', 198.3, -22.6],
      ['2021-22', 412.9, 29.8],
      ['2022-23', 638, 54],
      ['2023-24', 891, 77],
      ['2024-25', 1124.6, 102.3],
    ] as const
    expected.forEach(([year, revenue, profit]) => {
      const point = series.find((item) => item.financialYear === year)
      expect(point?.revenueLakh).toBeCloseTo(revenue, 6)
      expect(point?.profitLakh).toBeCloseTo(profit, 6)
    })
  })

  it('represents FY 2020-21 as missing', () => {
    const point = series.find((item) => item.financialYear === '2020-21')
    expect(point?.revenueLakh).toBeNull()
    expect(point?.profitLakh).toBeNull()
  })

  it('selects revised S1171 for FY 2021-22', () => {
    const point = series.find((item) => item.financialYear === '2021-22')
    expect(point?.filingId).toBe('S1171')
    expect(point?.revised).toBe(true)
  })

  it('does not count duplicate S1081 twice', () => {
    const point = series.find((item) => item.financialYear === '2018-19')
    expect(point?.filingId).toBe('S1081')
    expect(series.filter((item) => item.financialYear === '2018-19')).toHaveLength(1)
  })

  it('calculates latest margin and normal growth', () => {
    const latest = getLatestFinancials(series)
    expect(latest?.financialYear).toBe('2024-25')
    expect(latest?.revenueInr).toBeCloseTo(112_460_000, 4)
    expect(latest?.profitInr).toBeCloseTo(10_230_000, 4)
    expect(latest?.margin).toBeCloseTo(9.0965676685, 6)
    expect(latest?.growth).toBeCloseTo(26.218, 2)
    expect(latest?.unusualMovement).toBe(false)
  })

  it('calculates independent financial insights', () => {
    const insights = getFinancialInsights(series)
    expect(insights.highestRevenue?.financialYear).toBe('2024-25')
    expect(insights.highestProfit?.financialYear).toBe('2024-25')
    expect(insights.lossYears.map((item) => item.financialYear)).toEqual([
      '2016-17',
      '2019-20',
    ])
    expect(insights.largestIncrease?.financialYear).toBe('2017-18')
    expect(insights.largestDecrease?.financialYear).toBe('2019-20')
  })
})

describe('financial conversion and edge rules', () => {
  it('formats percentages to one decimal place', () => {
    expect(formatPercentOne(26.218)).toBe('26.2')
    expect(formatPercentOne(39.655)).toBe('39.7')
  })
  it('converts rupees to lakhs', () => {
    expect(toLakh(1_840_000, 'rupees')).toBeCloseTo(18.4, 6)
  })

  it('converts crores to lakhs', () => {
    expect(toLakh(6.38, 'crores')).toBeCloseTo(638, 6)
  })

  it('handles negative profit', () => {
    const result = normalizeFilings([filing({ profit: -22.6 })])
    expect(result[0]?.profitInr).toBe(-2_260_000)
  })

  it('returns unavailable growth for missing previous revenue', () => {
    const testSeries = [
      { financialYear: '2023-24', revenueLakh: null, profitLakh: 1, revenueGrowth: null, filingId: null, filingDate: null, revised: false },
      { financialYear: '2024-25', revenueLakh: 100, profitLakh: 10, revenueGrowth: null, filingId: 'X', filingDate: '2025-10-30', revised: false },
    ]
    expect(getLatestFinancials(testSeries)?.growth).toBeNull()
  })

  it('returns unavailable growth for zero previous revenue', () => {
    const testSeries = [
      { financialYear: '2023-24', revenueLakh: 0, profitLakh: 1, revenueGrowth: null, filingId: 'A', filingDate: '2024-10-30', revised: false },
      { financialYear: '2024-25', revenueLakh: 100, profitLakh: 10, revenueGrowth: null, filingId: 'B', filingDate: '2025-10-30', revised: false },
    ]
    expect(getLatestFinancials(testSeries)?.growth).toBeNull()
  })

  it('returns unavailable margin for zero revenue', () => {
    const testSeries = [
      { financialYear: '2024-25', revenueLakh: 0, profitLakh: 10, revenueGrowth: null, filingId: 'X', filingDate: '2025-10-30', revised: false },
    ]
    expect(getLatestFinancials(testSeries)?.margin).toBeNull()
  })

  it('preserves negative revenue instead of correcting it', () => {
    const result = normalizeFilings([filing({ revenue: -5, unit: 'lakhs' })])
    expect(result[0]?.revenueInr).toBe(-500_000)
  })

  it('handles extremely large figures without changing them', () => {
    expect(toLakh(1_000_000_000_000, 'crores')).toBe(100_000_000_000_000)
  })

  it('handles missing revenue and profit as unavailable', () => {
    const result = normalizeFilings([
      filing({ revenue: undefined, profit: undefined }),
    ])
    expect(result[0]?.revenueInr).toBeUndefined()
    expect(result[0]?.profitInr).toBeUndefined()
  })

  it('cleans S1239 as assumed crores while preserving original values', () => {
    const result = normalizeFilings([
      filing({
        id: 'S1239',
        filed: '2024-10-30',
        financial_year: '2023-24',
        unit: 'lakhs',
        revenue: 8.91,
        profit: 0.77,
      }),
    ])
    expect(result[0]?.revenueInr).toBe(89_100_000)
    expect(result[0]?.profitInr).toBe(7_700_000)
    expect(result[0]?.cleaning).toEqual({
      label: 'Corrected (assumed crores)',
      originalRevenue: 8.91,
      originalProfit: 0.77,
      originalUnit: 'lakhs',
      assumedUnit: 'crores',
    })
  })

  it('returns no FY2021-22 growth across missing FY2020-21', () => {
    const point = series.find(
      (item) => item.financialYear === '2021-22',
    )
    expect(point?.revenueGrowth).toBeNull()
    expect(point?.revenueGrowthNote).toContain('FY2020-21')
  })

  it('adds a short-first-year note to FY2017-18 growth', () => {
    const point = series.find(
      (item) => item.financialYear === '2017-18',
    )
    expect(point?.revenueGrowthNote).toContain('short first year')
  })

  it('supports rupees, lakhs and crores in the same dataset', () => {
    const result = normalizeFilings([
      filing({ id: 'R', unit: 'rupees', revenue: 100_000 }),
      filing({ id: 'L', unit: 'lakhs', revenue: 1 }),
      filing({ id: 'C', unit: 'crores', revenue: 0.01 }),
    ])
    expect(result.map((item) => item.revenueInr)).toEqual([
      100_000,
      100_000,
      100_000,
    ])
  })
})

describe('data edge cases', () => {
  it('accepts empty filings array', () => {
    expect(datasetSchema.parse({ company: 'Test', filings: [] }).filings).toEqual([])
  })

  it('rejects missing or empty company name', () => {
    expect(datasetSchema.safeParse({ filings: [] }).success).toBe(false)
    expect(datasetSchema.safeParse({ company: '   ', filings: [] }).success).toBe(false)
  })

  it('rejects invalid JSON structure and missing filing fields', () => {
    expect(() => JSON.parse('{')).toThrow()
    expect(datasetSchema.safeParse({ company: 'Test', filings: [{ form: 'Accounts', filed: '2025-10-30', financial_year: null }] }).success).toBe(false)
    expect(datasetSchema.safeParse({ company: 'Test', filings: [{ id: 'X', filed: '2025-10-30', financial_year: null }] }).success).toBe(false)
  })

  it('rejects invalid financial values', () => {
    expect(datasetSchema.safeParse({ company: 'Test', filings: [filing({ revenue: Number.NaN })] }).success).toBe(false)
    expect(datasetSchema.safeParse({ company: 'Test', filings: [filing({ profit: Number.POSITIVE_INFINITY })] }).success).toBe(false)
  })

  it('normalizes valid dates and marks invalid date', () => {
    expect(normalizeDate('2019-10-29')).toEqual({ iso: '2019-10-29', format: 'iso' })
    expect(normalizeDate('29/10/2019')).toEqual({ iso: '2019-10-29', format: 'dmy' })
    expect(normalizeDate('31/02/2025')).toEqual({ iso: null, format: 'invalid' })
  })

  it('detects duplicate IDs with identical and conflicting data', () => {
    const identical = normalizeFilings([
      filing({ id: 'DUP', filed: '2025-10-30' }),
      filing({ id: 'DUP', filed: '2025-10-30' }),
    ])
    const conflicting = normalizeFilings([
      filing({ id: 'DUP', filed: '2025-10-30', revenue: 100 }),
      filing({ id: 'DUP', filed: '2025-10-30', revenue: 999 }),
    ])
    expect(getDataAnomalies(identical).some((item) => item.type === 'duplicate')).toBe(true)
    expect(getDataAnomalies(conflicting).some((item) => item.type === 'duplicate')).toBe(true)
  })

  it('prefers later revised filing among multiple revised filings', () => {
    const filings = normalizeFilings([
      filing({ id: 'R1', filed: '2025-10-30', note: 'Revised', revenue: 100 }),
      filing({ id: 'R2', filed: '2025-12-15', note: 'Revised', revenue: 120 }),
    ])
    expect(getFinancialSeries(filings)[0]?.filingId).toBe('R2')
  })

  it('ignores unknown filing types in event generation', () => {
    const filings = normalizeFilings([filing({ id: 'UNK', form: 'Unknown filing type' })])
    expect(getDataAnomalies(filings).some((item) => item.type === 'missing-field')).toBe(false)
  })
})
