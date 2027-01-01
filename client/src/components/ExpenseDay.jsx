import React, { useState } from 'react'
import { localDay, dayLabel } from '../dates'
import './ExpenseDay.css'

export default function ExpenseDay ({ day, onChange }) {
  const [picking, setPicking] = useState(false)
  const today = localDay()
  const previous = new Date()
  previous.setDate(previous.getDate() - 1)
  const yesterday = localDay(previous)
  const custom = day !== today && day !== yesterday

  function choose (value) {
    setPicking(false)
    onChange(value)
  }

  return (
    <div className="expense-day" role="group" aria-label="Expense date">
      <div className="expense-day-options">
        <button type="button" aria-pressed={day === today} onClick={() => choose(today)}>Today</button>
        <button type="button" aria-pressed={day === yesterday} onClick={() => choose(yesterday)}>Yesterday</button>
        <button type="button" aria-pressed={custom} aria-expanded={picking} onClick={() => setPicking(!picking)}>
          {custom ? dayLabel(day) : 'Pick date'}
        </button>
      </div>
      {day === yesterday && (
        <small className="expense-day-note">Recording for {dayLabel(day)}</small>
      )}
      {picking && (
        <input
          className="field-input"
          type="date"
          aria-label="Expense date"
          autoFocus
          value={day}
          max={today}
          onChange={e => {
            if (e.target.value && e.target.validity.valid) onChange(e.target.value)
          }}
        />
      )}
    </div>
  )
}
