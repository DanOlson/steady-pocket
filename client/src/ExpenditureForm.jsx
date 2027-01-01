import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AppShell from './components/AppShell'
import BudgetMeter from './components/BudgetMeter'
import Button from './components/Button'
import Sheet from './components/Sheet'
import { TextField, MoneyField, SelectField } from './components/Field'

// Shared by the new/edit expense screens. `amount` is in cents. Pass
// onDelete to offer deletion (edit screen) behind a confirmation sheet.

export default function ExpenditureForm (props) {
  const {
    budgetId,
    category: initialCategory,
    categories,
    vendor,
    amount,
    description,
    heading,
    autoFocusAmount = false,
    onSubmit,
    onDelete
  } = props

  const [expenditure, setExpenditure] = useState({ vendor, amount, description })
  const categoryId = expenditure.expenseCategoryId === undefined
    ? initialCategory?.id
    : expenditure.expenseCategoryId
  const category = categories ? categories.find(item => item.id === categoryId) : initialCategory
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [saveFailed, setSaveFailed] = useState(false)
  const navigate = useNavigate()

  function handleSubmit (e) {
    e.preventDefault()
    if (expenditure.vendor && expenditure.amount && expenditure.description) {
      onSubmit(expenditure)
        .then(() => navigate(`/budgets/${budgetId}`))
        .catch(() => setSaveFailed(true))
    }
  }

  return (
    <AppShell>
      <h1 className="screen-title">{heading}</h1>
      {category && category.id && (
        <div className="form-context">
          <BudgetMeter
            label={category.name}
            spent={category.total_spend_to_date}
            budgeted={category.amount}
          />
        </div>
      )}
      <form onSubmit={handleSubmit}>
        {categories && (
          <SelectField
            label="Category"
            name="category"
            value={categoryId ?? ''}
            onChange={e => setExpenditure({
              ...expenditure,
              expenseCategoryId: e.target.value ? Number(e.target.value) : null
            })}
          >
            <option value="">Uncategorized</option>
            {categories.map(item => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </SelectField>
        )}
        <MoneyField
          label="Amount"
          name="amount"
          autoFocus={autoFocusAmount}
          defaultCents={amount}
          onChange={cents => setExpenditure({ ...expenditure, amount: cents })}
        />
        <TextField
          label="Description"
          name="description"
          defaultValue={description}
          onChange={e => setExpenditure({ ...expenditure, description: e.target.value })}
        />
        <TextField
          label="Vendor"
          name="vendor"
          defaultValue={vendor}
          onChange={e => setExpenditure({ ...expenditure, vendor: e.target.value })}
        />
        {saveFailed && (
          <p className="form-error" role="alert">Couldn't save. Check the server, then try again.</p>
        )}
        <div className="form-actions">
          <Button variant="primary" className="ui-btn-block" type="submit">Save expense</Button>
          <Button variant="quiet" className="ui-btn-block" to={`/budgets/${budgetId}`}>Cancel</Button>
          {onDelete && (
            <Button
              variant="destructive"
              className="ui-btn-block"
              onClick={() => setConfirmingDelete(true)}
            >
              Delete expense
            </Button>
          )}
        </div>
      </form>
      {onDelete && (
        <Sheet
          open={confirmingDelete}
          title="Delete expense"
          onClose={() => setConfirmingDelete(false)}
        >
          <p>This removes the expense and its amount from the budget.</p>
          <div className="form-actions">
            <Button variant="destructive" className="ui-btn-block" onClick={onDelete}>
              Delete expense
            </Button>
            <Button variant="quiet" className="ui-btn-block" onClick={() => setConfirmingDelete(false)}>
              Keep it
            </Button>
          </div>
        </Sheet>
      )}
    </AppShell>
  )
}
