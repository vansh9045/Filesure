import { format, isValid, parse } from 'date-fns'
import type { DateFormat } from '../types/filing'

export interface NormalizedDate {
  iso: string | null
  format: DateFormat
}

export function normalizeDate(value: string): NormalizedDate {
  const isoDate = parse(value, 'yyyy-MM-dd', new Date())
  if (isValid(isoDate) && format(isoDate, 'yyyy-MM-dd') === value) {
    return { iso: value, format: 'iso' }
  }

  const dmyDate = parse(value, 'dd/MM/yyyy', new Date())
  if (isValid(dmyDate) && format(dmyDate, 'dd/MM/yyyy') === value) {
    return { iso: format(dmyDate, 'yyyy-MM-dd'), format: 'dmy' }
  }

  return { iso: null, format: 'invalid' }
}

export function displayDate(value: string | null): string {
  if (!value) return 'Date unavailable'
  const date = parse(value, 'yyyy-MM-dd', new Date())
  return isValid(date) ? format(date, 'dd MMM yyyy') : 'Date unavailable'
}
