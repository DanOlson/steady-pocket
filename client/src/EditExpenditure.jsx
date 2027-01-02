import React, { useEffect, useState } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import ExpenditureForm from './ExpenditureForm'
import { monthSearch, dayFromSeconds } from './dates'
import AppShell from './components/AppShell'
import ErrorState from './components/ErrorState'
import Skeleton from './components/Skeleton'
import apiClient from './api-client'

export default function EditExpenditure () {
  const [expenditure, setExpenditure] = useState(null)
  const [categories, setCategories] = useState([])
  const [failed, setFailed] = useState(false)
  const { budgetId, id } = useParams()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()

  // Older bookmarks lack month context. Restore it for both Back and Cancel.
  useEffect(() => {
    if (expenditure?.effective_date == null || params.has('month')) return
    const month = dayFromSeconds(expenditure.effective_date).slice(0, 7)
    if (monthSearch(month)) {
      const next = new URLSearchParams(params)
      next.set('month', month)
      setParams(next, { replace: true })
    }
  }, [expenditure, params, setParams])

  useEffect(() => {
    let active = true
    setExpenditure(null)
    setFailed(false)
    Promise.all([apiClient.getExpenditure(id), apiClient.getBudget(budgetId)])
      .then(([{ expenditure }, { categories }]) => {
        if (!active) return
        setCategories(categories)
        setExpenditure(expenditure)
      })
      .catch(() => { if (active) setFailed(true) })
    return () => { active = false }
  }, [id, budgetId])

  function handleSubmit (updated) {
    return apiClient.updateExpenditure({ ...updated, id: expenditure.id })
  }

  function handleDelete () {
    apiClient.deleteExpenditure(expenditure.id)
      .then(() => navigate(`/budgets/${budgetId}${monthSearch(dayFromSeconds(expenditure.effective_date).slice(0, 7))}`))
  }

  if (failed) return <AppShell><ErrorState onRetry={() => window.location.reload()} /></AppShell>
  if (!expenditure) return <AppShell><Skeleton lines={5} /></AppShell>

  return (
    <ExpenditureForm
      heading="Edit expense"
      budgetId={budgetId}
      categories={categories}
      category={categories.find(item => item.id === expenditure.category_id)}
      effectiveDate={expenditure.effective_date}
      amount={expenditure.amount}
      vendor={expenditure.vendor}
      description={expenditure.description}
      onSubmit={handleSubmit}
      onDelete={handleDelete}
    />
  )
}
