import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom'
import { vi } from 'vitest'
import NewExpenditure from './NewExpenditure'

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn())
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

function renderNewExpenditure () {
  render(
    <MemoryRouter initialEntries={['/budgets/1/expenditures/new']}>
      <Routes>
        <Route path="/budgets/:budgetId/expenditures/new" element={<NewExpenditure />} />
        <Route path="/budgets/1" element={<Destination />} />
      </Routes>
    </MemoryRouter>
  )
}

test('focuses the amount field when recording a new expense', () => {
  renderNewExpenditure()
  expect(screen.getByLabelText(/amount/i)).toHaveFocus()
})

function Destination () {
  const { search } = useLocation()
  return <p>Saved{search}</p>
}

test.each([
  [false, '2026-01-01', 'Saved'],
  [true, '2025-12-31', 'Saved?month=2025-12']
])('records the local day across New Year (yesterday: %s)', async (previous, day, destination) => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 0, 1, 0, 15))
  fetch.mockResolvedValue({ ok: true, json: async () => ({}) })
  renderNewExpenditure()
  for (const [label, value] of [['Amount', '12.50'], ['Description', 'Lunch'], ['Vendor', 'Deli']]) {
    fireEvent.change(screen.getByLabelText(new RegExp(label)), { target: { value } })
  }
  if (previous) fireEvent.click(screen.getByText('Yesterday'))
  fireEvent.click(screen.getByText('Save expense'))
  await screen.findByText(destination)
  expect(JSON.parse(fetch.mock.calls[0][1].body).effective_date).toBe(Date.parse(day) / 1000)
})
