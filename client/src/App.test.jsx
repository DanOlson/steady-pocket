import React from 'react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { vi } from 'vitest'
import App from './App'

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    ok: true,
    json: () => Promise.resolve({ budgets: [] })
  }))
})

afterEach(() => {
  vi.unstubAllGlobals()
  window.history.replaceState(null, '', '/')
})

test('renders the budgets nav link', async () => {
  render(<App />)
  expect(await screen.findByRole('link', { name: /budgets/i })).toBeInTheDocument()
})

test.each([
  ['/budgets/1/expenditures/new?month=2024-02', '/budgets/1?month=2024-02'],
  ['/budgets/1/expenditures/new?categoryId=2&month=2024-02', '/budgets/1/categories/2?month=2024-02'],
  ['/budgets/1/expenditures/7/edit?categoryId=2&month=2024-02', '/budgets/1/categories/2?month=2024-02'],
  ['/budgets/1/expenditures/7/edit', '/budgets/1'],
  ['/budgets/1/categories/new', '/budgets/1'],
  ['/budgets/1/categories/2/edit', '/budgets/1/categories/2']
])('provides standalone Back and Cancel links on %s', async (path, parent) => {
  window.history.replaceState(null, '', path)
  fetch.mockResolvedValue({
    ok: true,
    json: async () => ({
      category: { id: 2, name: 'Dining' },
      categories: [],
      expenditure: { id: 7, amount: 1250 }
    })
  })
  render(<App />)
  expect(screen.getByRole('link', { name: /Back/ })).toHaveAttribute('href', parent)
  expect(await screen.findByRole('link', { name: 'Cancel' })).toHaveAttribute('href', parent)
})

test('can navigate from a past month into an expense and back using only app controls', async () => {
  window.history.replaceState(null, '', '/budgets/1?month=2024-02')
  const category = { id: 2, name: 'Dining', amount: 5000, total_spend_to_date: 1250 }
  const expenditure = {
    id: 7, category_id: 2, amount: 1250, vendor: 'Deli', description: 'Lunch',
    effective_date: Date.UTC(2024, 1, 10) / 1000
  }
  fetch.mockResolvedValue({
    ok: true,
    json: async () => ({
      budget: { name: 'Household' }, budgets: [], category, categories: [category],
      expenditure, expenditures: [expenditure]
    })
  })
  render(<App />)
  for (const name of [/Dining/, /Lunch/, /‹ Back$/, /Back to budget/]) {
    fireEvent.click(await screen.findByRole('link', { name }))
  }
  expect(await screen.findByText('February 2024')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('link', { name: /Budgets/ }))
  expect(await screen.findByText('Check for updates')).toBeInTheDocument()
})

test('an old expense bookmark returns to the month of the saved expense', async () => {
  window.history.replaceState(null, '', '/budgets/1/expenditures/7/edit')
  fetch.mockResolvedValue({
    ok: true,
    json: async () => ({
      categories: [],
      expenditure: { id: 7, effective_date: Date.UTC(2024, 1, 10) / 1000 }
    })
  })
  render(<App />)
  await waitFor(() => {
    for (const name of [/Back/, /Cancel/]) {
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', '/budgets/1?month=2024-02')
    }
  })
})
