import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { FilingRegister } from '../../src/components/dashboard/FilingRegister'
import { normalizeFilings } from '../../src/services/filingService'
import type { FilingRecord } from '../../src/types/filing'

const filings = normalizeFilings([
  { id: 'S1081', form: 'Accounts', filed: '29/10/2019', financial_year: '2018-19', unit: 'lakhs', revenue: 214.7, profit: 18.2 },
  { id: 'S1081', form: 'Accounts', filed: '2019-10-29', financial_year: '2018-19', unit: 'lakhs', revenue: 214.7, profit: 18.2 },
  { id: 'S1171', form: 'Accounts', filed: '2022-12-15', financial_year: '2021-22', unit: 'lakhs', revenue: 412.9, profit: 29.8, note: 'Revised' },
] as FilingRecord[])

describe('FilingRegister interactions', () => {
  it('searches by filing ID and displays duplicate/revised indicators', async () => {
    const user = userEvent.setup()
    render(<FilingRegister filings={filings} />)
    await user.type(screen.getByLabelText('Search filing ID or type'), 'S1081')
    expect(screen.getAllByText(/S1081/).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/Duplicate/).length).toBeGreaterThan(0)
  })

  it('filters by financial year and filing category', async () => {
    const user = userEvent.setup()
    render(<FilingRegister filings={filings} />)
    await user.selectOptions(screen.getByLabelText('Filter by financial year'), '2021-22')
    await user.selectOptions(screen.getByLabelText('Filter by filing category'), 'Financial')
    expect(screen.getAllByText('S1171').length).toBeGreaterThan(0)
    expect(screen.queryByText('S1081')).not.toBeInTheDocument()
  })

  it('toggles date sort and expands original JSON', async () => {
    const user = userEvent.setup()
    render(<FilingRegister filings={filings} />)
    await user.click(screen.getByRole('button', { name: 'Date ↓' }))
    await user.click(screen.getAllByRole('button', { name: /Expand filing S1081/ })[0])
    expect(screen.getAllByText(/Original filing JSON|"id": "S1081"/).length).toBeGreaterThan(0)
  })
})
