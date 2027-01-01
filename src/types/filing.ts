export type FilingUnit = 'rupees' | 'lakhs' | 'crores'
export type DateFormat = 'iso' | 'dmy' | 'invalid'

export interface FilingRecord {
  id: string
  form: string
  filed: string
  financial_year: string | null
  unit?: FilingUnit
  revenue?: number
  profit?: number
  directors?: string[]
  capital_inr?: number
  shareholders?: number
  shares?: number
  raised_inr?: number
  lender?: string
  amount_inr?: number
  name?: string
  note?: string
  [key: string]: unknown
}

export interface Dataset {
  company: string
  filings: FilingRecord[]
  note?: string
}

export interface NormalizedFiling extends FilingRecord {
  normalizedDate: string | null
  dateFormat: DateFormat
  revenueInr?: number
  profitInr?: number
  cleaning?: {
    label: 'Corrected (assumed crores)'
    originalRevenue: number
    originalProfit: number
    originalUnit: FilingUnit
    assumedUnit: 'crores'
  }
}

export interface FinancialPoint {
  financialYear: string
  revenueLakh: number | null
  profitLakh: number | null
  revenueGrowth: number | null
  revenueGrowthNote: string | null
  filingId: string | null
  filingDate: string | null
  revised: boolean
}

export interface LatestFinancials {
  financialYear: string
  revenueInr: number
  profitInr: number
  margin: number | null
  growth: number | null
  unusualMovement: boolean
}

export interface DataQualitySummary {
  duplicateIds: number
  revisedAccounts: number
  missingFinancialYears: number
  unusualMovements: number
  dateInconsistencies: number
  suspiciousChronology: number
}

export type EventCategory =
  | 'Incorporation'
  | 'Accounts'
  | 'Annual return'
  | 'Share allotment'
  | 'Loan registration'
  | 'Loan repayment'
  | 'Director joined'
  | 'Director left'

export interface CompanyEvent {
  id: string
  filingId: string
  category: EventCategory
  date: string | null
  originalDate: string
  explanation: string
  filing: NormalizedFiling
}

export type AnomalySeverity = 'High' | 'Medium' | 'Low'
export type AnomalyType =
  | 'duplicate'
  | 'revised'
  | 'missing-year'
  | 'date-format'
  | 'unusual-movement'
  | 'loan-chronology'
  | 'missing-field'
  | 'cleaning-correction'

export interface DataAnomaly {
  id: string
  type: AnomalyType
  severity: AnomalySeverity
  title: string
  filingIds: string[]
  detected: string
  matters: string
  handled: string
}

export interface FinancialInsights {
  highestRevenue: FinancialPoint | null
  highestProfit: FinancialPoint | null
  lossYears: FinancialPoint[]
  largestIncrease: FinancialPoint | null
  largestDecrease: FinancialPoint | null
}

export interface CompanyStory {
  summary: string
  details: string[]
}
