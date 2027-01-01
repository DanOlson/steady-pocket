import React, { useState, useEffect } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import ExpenditureForm from './ExpenditureForm'
import apiClient from './api-client'

function useQuery () {
  return new URLSearchParams(useLocation().search);
}

export default function NewExpenditure () {
  const query = useQuery()
  const categoryId = query.get('categoryId')
  const { budgetId } = useParams()
  const [category, setCategory] = useState({})

  useEffect(() => {
    // Without a category in the URL the expense is recorded uncategorized,
    // to be filed from the budget screen later.
    if (!categoryId) {
      return
    }
    apiClient.getCategory(categoryId)
      .then(json => {
        setCategory(json.category)
      })
  }, [budgetId, categoryId])

  function handleSubmit (expenditure) {
    return apiClient.createExpenditure({
      ...expenditure,
      budgetId: Number(budgetId),
      expenseCategoryId: categoryId ? Number(categoryId) : undefined
    })
  }

  return (
    <ExpenditureForm
      heading="Record expense"
      budgetId={budgetId}
      category={category}
      autoFocusAmount
      onSubmit={handleSubmit}
    />
  )
}
