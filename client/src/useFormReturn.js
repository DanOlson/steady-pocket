import { useMatch, useSearchParams } from 'react-router-dom'
import { budgetMonth, monthSearch } from './dates'

// Resolve a real parent URL even when the form is the first page in a standalone window.
export default function useFormReturn () {
  const create = useMatch('/budgets/:budgetId/:section/new')
  const edit = useMatch('/budgets/:budgetId/:section/:id/edit')
  const [params] = useSearchParams()
  const form = create || edit
  if (!form) return null

  const { budgetId, section, id } = form.params
  const categoryId = section === 'categories' ? id : params.get('categoryId')
  const categoryPath = /^\d+$/.test(categoryId) ? `/categories/${categoryId}` : ''
  return `/budgets/${budgetId}${categoryPath}${monthSearch(budgetMonth(params))}`
}
