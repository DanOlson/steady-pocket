import React, { useState, useEffect } from 'react'
import { useParams, Link, useSearchParams } from 'react-router-dom'
import { budgetMonth, currentMonth, monthLabel, monthSearch, shiftMonth, dayFromSeconds, dayLabel } from './dates'
import AppShell from './components/AppShell'
import BudgetMeter from './components/BudgetMeter'
import Button from './components/Button'
import Card from './components/Card'
import EmptyState from './components/EmptyState'
import ErrorState from './components/ErrorState'
import Skeleton from './components/Skeleton'
import { SelectField } from './components/Field'
import apiClient from './api-client'
import { formatCurrency } from './format'
import './Budget.css'

export default function Budget () {
  const { id } = useParams()
  const [params] = useSearchParams()
  const month = budgetMonth(params)
  return <MonthlyBudget key={`${id}-${month}`} id={id} month={month} />
}

function MonthlyBudget ({ id, month }) {
  const [budget, setBudget] = useState(null)
  const [categories, setCategories] = useState([])
  const [expenditures, setExpenditures] = useState([])
  const [summary, setSummary] = useState(null)
  const [status, setStatus] = useState('loading')
  const historical = month !== currentMonth()

  useEffect(fetchBudget, [id, month])

  function fetchBudget () {
    apiClient.getBudget(id, month)
      .then(json => {
        setBudget(json.budget)
        setCategories(json.categories)
        setExpenditures(json.expenditures || [])
        setSummary(json.summary)
        setStatus('ready')
      })
      .catch(() => setStatus('error'))
  }

  // All amounts in cents, as the API returns them
  const totals = categories.reduce((acc, category) => {
    acc.amount = (acc.amount || 0) + category.amount
    acc.spendToDate = (acc.spendToDate || 0) + category.total_spend_to_date
    return acc
  }, {})
  const totalBudgeted = summary ? summary.budgeted_amount : totals.amount
  const totalSpend = summary ? summary.total_spend_to_date : totals.spendToDate
  const uncategorized = expenditures.filter(expenditure => !expenditure.category_id)

  function fileExpenditure (expenditure, categoryId) {
    if (!categoryId) {
      return
    }
    apiClient.updateExpenditure({
      id: expenditure.id,
      expenseCategoryId: Number(categoryId)
    })
      .then(fetchBudget)
      .catch(() => setStatus('error'))
  }

  if (status === 'error') {
    return (
      <AppShell>
        <ErrorState onRetry={fetchBudget} />
      </AppShell>
    )
  }

  if (status === 'loading') {
    return (
      <AppShell>
        <Skeleton lines={6} />
      </AppShell>
    )
  }

  return budget && (
    <AppShell
      action={
        <Button variant="primary" className="ui-btn-block" to={`/budgets/${id}/expenditures/new${monthSearch(month)}`}>
          + Record expense
        </Button>
      }
    >
      <header className="budget-header">
        <h1>{budget.name}</h1>
        <nav className="budget-period" aria-label="Budget month">
          <Link aria-label="Previous month" to={monthSearch(shiftMonth(month, -1))}>‹</Link>
          <span>{monthLabel(month)}</span>
          {historical && (
            <>
              <Link aria-label="Next month" to={`/budgets/${id}${monthSearch(shiftMonth(month, 1))}`}>›</Link>
              <Link className="current-month" to={`/budgets/${id}`}>This month</Link>
            </>
          )}
        </nav>
      </header>

      <BudgetMeter historical={historical} hero spent={totalSpend} budgeted={totalBudgeted} label="Total spent" />

      {uncategorized.length > 0 && (
        <section className="screen-section">
          <div className="screen-section-head">
            <span>Needs filing</span>
            <span className="screen-section-count">{uncategorized.length}</span>
          </div>
          {uncategorized.map(expenditure => (
            <Card className="filing-card" key={expenditure.id}>
              <div className="filing-line">
                <span className="filing-amount">{formatCurrency(expenditure.amount / 100)}</span>
                <Link className="filing-desc" aria-label={`Edit expense from ${expenditure.vendor}`} to={`/budgets/${id}/expenditures/${expenditure.id}/edit${monthSearch(month)}`}>
                  {expenditure.effective_date != null && dayLabel(dayFromSeconds(expenditure.effective_date)) + ' · '}
                  {expenditure.vendor} · {expenditure.description}
                </Link>
              </div>
              <SelectField
                label="Category"
                name={`category-${expenditure.id}`}
                defaultValue=""
                onChange={e => fileExpenditure(expenditure, e.target.value)}
              >
                <option value="">Choose a category</option>
                {categories.map(category => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </SelectField>
            </Card>
          ))}
        </section>
      )}

      <section className="screen-section">
        <div className="screen-section-head">
          <span>Categories</span>
          <span>{monthLabel(month).split(' ')[0]}</span>
        </div>
        {categories.map(category => (
          <Link
            key={category.id}
            className="budget-category-row"
            to={`/budgets/${id}/categories/${category.id}${monthSearch(month)}`}
          >
            <BudgetMeter
              historical={historical}
              label={category.name}
              spent={category.total_spend_to_date}
              budgeted={category.amount}
            />
          </Link>
        ))}
        {categories.length === 0 && (
          <EmptyState
            title="No categories yet"
            message="Add a category to start budgeting this month."
          />
        )}
        {!historical && (
          <Button variant="quiet" className="ui-btn-block" to={`/budgets/${id}/categories/new`}>
            + Add a category
          </Button>
        )}
      </section>
    </AppShell>
  )
}
