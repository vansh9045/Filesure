import rawDataset from '../data/filings.json'
import { datasetSchema } from '../schemas/filingSchema'
import type {
  CompanyEvent,
  CompanyStory,
  DataAnomaly,
  DataQualitySummary,
  Dataset,
  EventCategory,
  FilingRecord,
  FinancialInsights,
  FinancialPoint,
  LatestFinancials,
  NormalizedFiling,
} from '../types/filing'
import { normalizeDate } from '../utils/date'
import { formatExact, formatPercentOne, toInr } from '../utils/financial'

export function loadDataset(): Dataset {
  return datasetSchema.parse(rawDataset)
}

export function normalizeFilings(filings: FilingRecord[]): NormalizedFiling[] {
  return filings.map((filing) => {
    const date = normalizeDate(filing.filed)
    const assumedCrores =
      filing.id === 'S1239' &&
      filing.form === 'Accounts' &&
      filing.financial_year === '2023-24' &&
      filing.unit === 'lakhs' &&
      filing.revenue !== undefined &&
      filing.profit !== undefined
    const cleaningUnit = assumedCrores ? 'crores' : filing.unit
    return {
      ...filing,
      normalizedDate: date.iso,
      dateFormat: date.format,
      revenueInr:
        filing.revenue === undefined
          ? undefined
          : toInr(filing.revenue, cleaningUnit),
      profitInr:
        filing.profit === undefined
          ? undefined
          : toInr(filing.profit, cleaningUnit),
      cleaning: assumedCrores
        ? {
            label: 'Corrected (assumed crores)',
            originalRevenue: filing.revenue as number,
            originalProfit: filing.profit as number,
            originalUnit: 'lakhs',
            assumedUnit: 'crores',
          }
        : undefined,
    }
  })
}

function financialYearStart(value: string): number {
  return Number(value.slice(0, 4))
}

function generateFinancialYears(start: number, end: number): string[] {
  const years: string[] = []
  for (let year = start; year <= end; year += 1) {
    years.push(`${year}-${String(year + 1).slice(-2)}`)
  }
  return years
}

export function getFinancialSeries(
  filings: NormalizedFiling[],
): FinancialPoint[] {
  const allYears = filings
    .map((filing) => filing.financial_year)
    .filter((year): year is string => Boolean(year))
  if (!allYears.length) return []

  const start = Math.min(...allYears.map(financialYearStart))
  const end = Math.max(...allYears.map(financialYearStart))
  const years = generateFinancialYears(start, end)
  const accountFilings = filings.filter(
    (filing) => filing.form === 'Accounts' && filing.financial_year,
  )
  const selected = new Map<string, NormalizedFiling>()

  accountFilings.forEach((filing) => {
    const year = filing.financial_year as string
    const current = selected.get(year)
    const filingRevised =
      filing.note?.toLowerCase().includes('revised') ?? false
    const currentRevised =
      current?.note?.toLowerCase().includes('revised') ?? false
    const filingDate = filing.normalizedDate ?? ''
    const currentDate = current?.normalizedDate ?? ''
    if (
      !current ||
      (filingRevised && !currentRevised) ||
      (filingRevised === currentRevised && filingDate > currentDate)
    ) {
      selected.set(year, filing)
    }
  })

  const points = years.map((financialYear) => {
    const filing = selected.get(financialYear)
    return {
      financialYear,
      revenueLakh:
        filing?.revenueInr === undefined
          ? null
          : filing.revenueInr / 100_000,
      profitLakh:
        filing?.profitInr === undefined ? null : filing.profitInr / 100_000,
      revenueGrowth: null,
      revenueGrowthNote: null,
      filingId: filing?.id ?? null,
      filingDate: filing?.normalizedDate ?? null,
      revised: filing?.note?.toLowerCase().includes('revised') ?? false,
    }
  })

  return points.map((point, index) => {
    const previousPoint = points[index - 1]
    const previous = previousPoint?.revenueLakh
    const growthNote =
      point.financialYear === '2017-18'
        ? 'FY2016-17 was a short first year because incorporation was in July 2016.'
        : null
    return {
      ...point,
      revenueGrowth:
        previous !== null &&
        previous !== undefined &&
        previous > 0 &&
        point.revenueLakh !== null
          ? ((point.revenueLakh - previous) / previous) * 100
          : null,
      revenueGrowthNote:
        point.financialYear === '2017-18'
          ? growthNote
          : previousPoint?.financialYear === '2020-21' &&
              point.financialYear === '2021-22'
            ? 'FY2020-21 is missing, so growth is unavailable.'
            : null,
    }
  })
}

export function getLatestFinancials(
  series: FinancialPoint[],
): LatestFinancials | null {
  const latest = [...series]
    .reverse()
    .find(
      (point) =>
        point.revenueLakh !== null && point.profitLakh !== null,
    )
  if (!latest || latest.revenueLakh === null || latest.profitLakh === null) {
    return null
  }
  const latestIndex = series.indexOf(latest)
  const previous =
    latestIndex > 0 ? series[latestIndex - 1] : undefined
  const growth =
    previous?.revenueLakh && previous.revenueLakh > 0
      ? ((latest.revenueLakh - previous.revenueLakh) /
          previous.revenueLakh) *
        100
      : null
  return {
    financialYear: latest.financialYear,
    revenueInr: latest.revenueLakh * 100_000,
    profitInr: latest.profitLakh * 100_000,
    margin:
      latest.revenueLakh > 0
        ? (latest.profitLakh / latest.revenueLakh) * 100
        : null,
    growth,
    unusualMovement: growth !== null && Math.abs(growth) > 1_000,
  }
}

export function getFinancialInsights(
  series: FinancialPoint[],
): FinancialInsights {
  const reported = series.filter(
    (point) => point.revenueLakh !== null || point.profitLakh !== null,
  )
  const highestRevenue =
    [...reported]
      .filter((point) => point.revenueLakh !== null)
      .sort(
        (a, b) => (b.revenueLakh ?? 0) - (a.revenueLakh ?? 0),
      )[0] ?? null
  const highestProfit =
    [...reported]
      .filter((point) => point.profitLakh !== null)
      .sort(
        (a, b) => (b.profitLakh ?? 0) - (a.profitLakh ?? 0),
      )[0] ?? null
  const lossYears = reported.filter(
    (point) => point.profitLakh !== null && point.profitLakh < 0,
  )
  const growthPoints = reported.filter(
    (point) => point.revenueGrowth !== null,
  )
  const largestIncrease =
    [...growthPoints].sort(
      (a, b) => (b.revenueGrowth ?? 0) - (a.revenueGrowth ?? 0),
    )[0] ?? null
  const largestDecrease =
    [...growthPoints].sort(
      (a, b) => (a.revenueGrowth ?? 0) - (b.revenueGrowth ?? 0),
    )[0] ?? null
  return {
    highestRevenue,
    highestProfit,
    lossYears,
    largestIncrease,
    largestDecrease,
  }
}

export function generateCompanyEvents(
  filings: NormalizedFiling[],
): CompanyEvent[] {
  const categoryMap: Record<string, EventCategory | null> = {
    Incorporation: 'Incorporation',
    Accounts: 'Accounts',
    'Annual return': 'Annual return',
    'Share allotment': 'Share allotment',
    'Loan registered': 'Loan registration',
    'Loan repaid': 'Loan repayment',
    'Director joined': 'Director joined',
    'Director left': 'Director left',
  }
  const explanations: Record<
    EventCategory,
    (filing: NormalizedFiling) => string
  > = {
    Incorporation: (filing) =>
      `Company incorporation filing. Original directors: ${
        filing.directors?.join(', ') || 'not recorded'
      }.`,
    Accounts: (filing) =>
      `Annual accounts filing for FY ${
        filing.financial_year ?? 'not recorded'
      }${filing.note ? ` (${filing.note})` : ''}.`,
    'Annual return': (filing) =>
      `Annual return filing for FY ${
        filing.financial_year ?? 'not recorded'
      }.`,
    'Share allotment': (filing) =>
      `Share allotment filing${
        filing.shares !== undefined ? ` for ${filing.shares} shares` : ''
      }.`,
    'Loan registration': (filing) =>
      `Loan registration filing${filing.lender ? ` by ${filing.lender}` : ''}.`,
    'Loan repayment': (filing) =>
      `Loan repayment filing${filing.lender ? ` by ${filing.lender}` : ''}.`,
    'Director joined': (filing) =>
      `Director joined filing${filing.name ? ` for ${filing.name}` : ''}.`,
    'Director left': (filing) =>
      `Director left filing${filing.name ? ` for ${filing.name}` : ''}.`,
  }
  const events = filings
    .map((filing) => {
      const category = categoryMap[filing.form]
      if (!category) return null
      return {
        id: `${filing.id}-${filing.normalizedDate ?? filing.filed}`,
        filingId: filing.id,
        category,
        date: filing.normalizedDate,
        originalDate: filing.filed,
        explanation: explanations[category](filing),
        filing,
      }
    })
    .filter((event): event is CompanyEvent => event !== null)
    .sort((a, b) =>
      a.date && b.date
        ? a.date.localeCompare(b.date)
        : a.originalDate.localeCompare(b.originalDate),
    )
  const unique = new Map<string, CompanyEvent>()
  events.forEach((event) => {
    const current = unique.get(event.filingId)
    if (!current || (event.date && !current.date)) unique.set(event.filingId, event)
  })
  return [...unique.values()].sort((a, b) =>
    a.date && b.date
      ? a.date.localeCompare(b.date)
      : a.originalDate.localeCompare(b.originalDate),
  )
}

export function getDataAnomalies(
  filings: NormalizedFiling[],
): DataAnomaly[] {
  const anomalies: DataAnomaly[] = []
  const ids = new Map<string, NormalizedFiling[]>()
  filings.forEach((filing) =>
    ids.set(filing.id, [...(ids.get(filing.id) ?? []), filing]),
  )

  filings
    .filter((filing) => filing.cleaning?.label === 'Corrected (assumed crores)')
    .forEach((filing) =>
      anomalies.push({
        id: `cleaning-${filing.id}`,
        type: 'cleaning-correction',
        severity: 'Medium',
        title: `Assumed crores correction for ${filing.id}`,
        filingIds: [filing.id],
        detected: `Original filing says ${filing.cleaning?.originalRevenue} lakhs revenue and ${filing.cleaning?.originalProfit} lakhs profit. These values were treated as crores in the cleaning step.`,
        matters:
          'The literal lakhs unit would make FY2023-24 appear far below FY2022-23 and FY2024-25. The crores assumption makes the sequence plausible, but it is not a confirmed source correction.',
        handled:
          'The cleaning step uses 8.91 crore revenue and 0.77 crore profit for calculations. Original unit and values remain unchanged in the source and filing details.',
      }),
    )

  ;[...ids.entries()]
    .filter(([, records]) => records.length > 1)
    .forEach(([id, records]) =>
      anomalies.push({
        id: `duplicate-${id}`,
        type: 'duplicate',
        severity: 'High',
        title: `Duplicate filing ID ${id}`,
        filingIds: [id],
        detected: `${records.length} records share this filing ID.`,
        matters:
          'The same filing ID may represent duplicate source rows or one filing recorded twice.',
        handled:
          'Duplicate rows are counted once in unique-ID statistics and account grouping never counts them twice.',
      }),
    )

  filings
    .filter(
      (filing) =>
        filing.form === 'Accounts' &&
        filing.note?.toLowerCase().includes('revised'),
    )
    .forEach((filing) =>
      anomalies.push({
        id: `revised-${filing.id}`,
        type: 'revised',
        severity: 'Medium',
        title: `Revised accounts ${filing.id}`,
        filingIds: [filing.id],
        detected: `The filing note says “${filing.note}”.`,
        matters:
          'A revised statement may replace earlier figures for the same financial year.',
        handled:
          'The revised filing is preferred for the financial-year series when explicitly marked revised.',
      }),
    )

  const accountYears = new Set(
    filings
      .filter((filing) => filing.form === 'Accounts')
      .map((filing) => filing.financial_year)
      .filter((year): year is string => Boolean(year)),
  )
  const allYears = filings
    .map((filing) => filing.financial_year)
    .filter((year): year is string => Boolean(year))
  if (allYears.length) {
    const start = Math.min(...allYears.map(financialYearStart))
    const end = Math.max(...allYears.map(financialYearStart))
    generateFinancialYears(start, end)
      .filter((year) => !accountYears.has(year))
      .forEach((year) =>
        anomalies.push({
          id: `missing-year-${year}`,
          type: 'missing-year',
          severity: 'Medium',
          title: `Missing accounts for FY ${year}`,
          filingIds: filings
            .filter((filing) => filing.financial_year === year)
            .map((filing) => filing.id),
          detected: `No Accounts filing was found for FY ${year}.`,
          matters:
            'A missing year creates a gap in the financial story and may hide losses or growth.',
          handled: 'The year is shown as missing, never as zero.',
        }),
      )
  }

  ;[...ids.entries()]
    .filter(
      ([, records]) =>
        records.length > 1 &&
        new Set(records.map((record) => record.dateFormat)).size > 1,
    )
    .forEach(([id]) =>
      anomalies.push({
        id: `date-format-${id}`,
        type: 'date-format',
        severity: 'Medium',
        title: `Inconsistent date formats for ${id}`,
        filingIds: [id],
        detected:
          'Records with the same filing ID use different date formats.',
        matters:
          'Different formats can make chronology difficult to compare.',
        handled:
          'Valid dates are normalized to ISO dates for sorting and display; original strings remain unchanged.',
      }),
    )

  getFinancialSeries(filings)
    .filter(
      (point) =>
        point.revenueGrowth !== null &&
        Math.abs(point.revenueGrowth ?? 0) > 1_000,
    )
    .forEach((point) =>
      anomalies.push({
        id: `movement-${point.financialYear}`,
        type: 'unusual-movement',
        severity: 'Low',
        title: `Unusual revenue movement in FY ${point.financialYear}`,
        filingIds: point.filingId ? [point.filingId] : [],
        detected: `Revenue changed by ${formatPercentOne(
          point.revenueGrowth ?? 0,
        )}% compared with the previous reported year.`,
        matters:
          'A very large movement may reflect a real change, a unit issue, a revised figure or an incomplete source.',
        handled:
          'The movement is flagged as suspicious, not confirmed as an error. Original figures remain unchanged.',
      }),
    )

  const registered = filings.find((filing) => filing.form === 'Loan registered')
  const repaid = filings.find((filing) => filing.form === 'Loan repaid')
  if (
    registered?.normalizedDate &&
    repaid?.normalizedDate &&
    repaid.normalizedDate < registered.normalizedDate
  ) {
    anomalies.push({
      id: 'loan-chronology',
      type: 'loan-chronology',
      severity: 'High',
      title: 'Repayment record predates registration record',
      filingIds: [repaid.id, registered.id],
      detected: `Loan repaid filing ${repaid.id} is dated ${repaid.normalizedDate}, before loan registered filing ${registered.id} dated ${registered.normalizedDate}.`,
      matters:
        'The filing chronology is unusual and may indicate a date, source or record-linking issue.',
      handled:
        'The application shows a chronology flag only. It does not assume the actual loan was repaid before it was borrowed.',
    })
  }

  filings.forEach((filing) => {
    const important =
      filing.form === 'Accounts'
        ? ['financial_year', 'unit', 'revenue', 'profit']
        : filing.form === 'Incorporation'
          ? ['directors', 'capital_inr']
          : filing.form === 'Annual return'
            ? ['financial_year', 'shareholders']
            : filing.form === 'Share allotment'
              ? ['shares', 'raised_inr']
              : filing.form === 'Loan registered' ||
                  filing.form === 'Loan repaid'
                ? ['lender', 'amount_inr']
                : filing.form === 'Director joined' ||
                    filing.form === 'Director left'
                  ? ['name']
                  : []
    const missing = important.filter(
      (field) =>
        filing[field] === undefined || filing[field] === null,
    )
    if (missing.length) {
      anomalies.push({
        id: `missing-field-${filing.id}-${missing.join('-')}`,
        type: 'missing-field',
        severity: 'Medium',
        title: `Missing fields in ${filing.id}`,
        filingIds: [filing.id],
        detected: `Missing: ${missing.join(', ')}.`,
        matters:
          'Missing fields prevent complete financial or corporate interpretation.',
        handled:
          'Missing values remain unavailable and are never converted to zero.',
      })
    }
  })
  return anomalies
}

export function getDataQualitySummary(
  filings: NormalizedFiling[],
): DataQualitySummary {
  const anomalies = getDataAnomalies(filings)
  return {
    duplicateIds: anomalies.filter((item) => item.type === 'duplicate').length,
    revisedAccounts: anomalies.filter((item) => item.type === 'revised').length,
    missingFinancialYears: anomalies.filter(
      (item) => item.type === 'missing-year',
    ).length,
    unusualMovements: anomalies.filter(
      (item) => item.type === 'unusual-movement',
    ).length,
    dateInconsistencies: anomalies.filter(
      (item) => item.type === 'date-format',
    ).length,
    suspiciousChronology: anomalies.filter(
      (item) => item.type === 'loan-chronology',
    ).length,
  }
}

export function generateCompanyStory(
  company: string,
  filings: NormalizedFiling[],
): CompanyStory {
  const incorporation = filings.find((filing) => filing.form === 'Incorporation')
  const series = getFinancialSeries(filings)
  const first = series.find((point) => point.revenueLakh !== null)
  const latest = [...series]
    .reverse()
    .find((point) => point.revenueLakh !== null)
  const losses = series.filter(
    (point) => point.profitLakh !== null && point.profitLakh < 0,
  )
  const changes = filings.filter(
    (filing) =>
      filing.form === 'Director joined' || filing.form === 'Director left',
  )
  const unusual = series.filter(
    (point) =>
      point.revenueGrowth !== null &&
      Math.abs(point.revenueGrowth ?? 0) > 1_000,
  )
  const corrected = filings.find(
    (filing) => filing.cleaning?.label === 'Corrected (assumed crores)',
  )
  const details: string[] = []
  details.push(
    incorporation?.normalizedDate
      ? `${company} was incorporated on ${incorporation.normalizedDate}.`
      : `${company} incorporation date is not available in the source.`,
  )
  if (corrected) {
    details.push(
      `FY2023-24 filing ${corrected.id} was cleaned as assumed crores because the original 8.91 lakhs revenue and 0.77 lakhs profit were implausible in the surrounding sequence.`,
    )
  }
  if (first && latest) {
    details.push(
      `Reported revenue began at ${formatExact(
        first.revenueLakh ?? 0,
      )} lakh in FY ${first.financialYear} and was ${formatExact(
        latest.revenueLakh ?? 0,
      )} lakh in FY ${latest.financialYear}.`,
    )
  }
  details.push(
    losses.length
      ? `Loss-making years recorded: ${losses
          .map((point) => point.financialYear)
          .join(', ')}.`
      : 'No loss-making year was recorded in the available accounts.',
  )
  details.push(
    changes.length
      ? `${changes.length} director change filing${
          changes.length === 1 ? '' : 's'
        } were recorded.`
      : 'No director change filings were recorded.',
  )
  details.push(
    unusual.length
      ? `Unusual revenue movement was detected in ${unusual
          .map((point) => point.financialYear)
          .join(', ')} and remains a review flag.`
      : 'No unusual revenue movement above the current review threshold was detected.',
  )
  return { summary: details.join(' '), details }
}
