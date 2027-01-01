import type { NormalizedFiling } from '../types/filing'

export function category(form: string): string {
  if (form === 'Accounts') return 'Financial'
  if (form === 'Annual return') return 'Annual return'
  if (form.includes('Director')) return 'Director'
  if (form.includes('Loan')) return 'Loan'
  if (form === 'Share allotment') return 'Capital'
  return 'Corporate'
}

export function filterFilingRegister(
  filings: NormalizedFiling[],
  query: string,
  year: string,
  categoryFilter: string,
  direction: 'asc' | 'desc',
) {
  const normalized = query.trim().toLowerCase()
  return filings
    .filter(
      (filing) =>
        (!normalized ||
          filing.id.toLowerCase().includes(normalized) ||
          filing.form.toLowerCase().includes(normalized)) &&
        (year === 'all' || filing.financial_year === year) &&
        (categoryFilter === 'all' ||
          category(filing.form) === categoryFilter),
    )
    .sort((a, b) => {
      const comparison = (a.normalizedDate ?? '').localeCompare(
        b.normalizedDate ?? '',
      )
      return direction === 'asc' ? comparison : -comparison
    })
}
