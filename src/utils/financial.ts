import type { FilingUnit } from '../types/filing'

export function unitToMultiplier(unit?: FilingUnit): number {
  if (unit === 'lakhs') return 100_000
  if (unit === 'crores') return 10_000_000
  return 1
}

export function toInr(value: number, unit?: FilingUnit): number {
  return value * unitToMultiplier(unit)
}

export function toLakh(value: number, unit?: FilingUnit): number {
  return toInr(value, unit) / 100_000
}

export function formatCrores(valueInr: number): string {
  return `₹${(valueInr / 10_000_000).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} cr`
}

export function formatExact(value: number): string {
  return value.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

export function formatPercentOne(value: number): string {
  return value.toLocaleString('en-IN', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })
}

export function formatLakh(value: number): string {
  return `₹${value.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} lakh`
}
