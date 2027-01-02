import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { vi } from 'vitest'
import EditExpenditure from './EditExpenditure'
import { localDay } from './dates'

const expense = { effective_date: Date.parse(localDay()) / 1000, id: 7, amount: 850, vendor: 'Deli', description: 'Lunch', category_id: 1 }
const categories = [
  { id: 1, name: 'Groceries', amount: 20000 },
  { id: 2, name: 'Dining', amount: 10000 }
]

async function renderEdit () {
  vi.stubGlobal('fetch', vi.fn(async url => ({
    ok: true,
    json: async () => url.endsWith('/7') ? { expenditure: expense } : { categories }
  })))
  render(
    <MemoryRouter initialEntries={['/budgets/1/expenditures/7/edit']}>
      <Routes>
        <Route path="/budgets/:budgetId/expenditures/:id/edit" element={<EditExpenditure />} />
        <Route path="/budgets/1" element={<p>Budget</p>} />
      </Routes>
    </MemoryRouter>
  )
  return screen.findByRole('combobox', { name: 'Category' })
}

afterEach(() => vi.unstubAllGlobals())

test.each([['2', 2], ['', null]])('moves the existing expense to category "%s" only on save', async (value, expected) => {
  const select = await renderEdit()
  expect(select).toHaveValue('1')
  fireEvent.change(select, { target: { value } })
  if (value) expect(screen.getByRole('meter', { name: 'Dining spending' })).toBeInTheDocument()
  else expect(screen.queryByRole('meter')).toBeNull()
  expect(fetch).toHaveBeenCalledTimes(2)
  fireEvent.click(screen.getByText('Save expense'))
  await screen.findByText('Budget')
  const [url, options] = fetch.mock.calls[2]
  expect(url).toBe('/api/v1/expenditures/7')
  expect(options.method).toBe('PATCH')
  expect(JSON.parse(options.body).expenditure).toEqual({
    expense_category_id: expected, vendor: 'Deli', description: 'Lunch', amount: 850
  })
})

test('leaves the category alone when editing other details', async () => {
  await renderEdit()
  fireEvent.change(screen.getByLabelText('Vendor'), { target: { value: 'Market' } })
  fireEvent.click(screen.getByText('Save expense'))
  await screen.findByText('Budget')
  expect(JSON.parse(fetch.mock.calls[2][1].body).expenditure).not.toHaveProperty('expense_category_id')
})

test('changes the effective day without touching the category', async () => {
  await renderEdit()
  fireEvent.click(screen.getByText('Pick date'))
  fireEvent.change(screen.getByLabelText('Expense date', { selector: 'input' }), { target: { value: '2024-02-29' } })
  fireEvent.click(screen.getByText('Save expense'))
  await screen.findByText('Budget')
  const { expenditure } = JSON.parse(fetch.mock.calls[2][1].body)
  expect(expenditure.effective_date).toBe(Date.UTC(2024, 1, 29) / 1000)
  expect(expenditure).not.toHaveProperty('expense_category_id')
})
