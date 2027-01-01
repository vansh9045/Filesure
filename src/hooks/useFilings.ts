import { useMemo } from 'react'
import { loadDataset } from '../services/filingService'

export function useFilings() {
  return useMemo(() => {
    const dataset = loadDataset()
    return {
      company: dataset.company,
      note: dataset.note,
      filings: dataset.filings,
    }
  }, [])
}
