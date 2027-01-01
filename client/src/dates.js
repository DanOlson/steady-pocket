// Calendar days use local year/month/day, encoded at UTC midnight to match
// the API's month boundaries. Decode in UTC so a day never shifts on display.
export function localDay (date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function dayFromSeconds (seconds) {
  return new Date(seconds * 1000).toISOString().slice(0, 10)
}

export function dayLabel (day) {
  return new Date(day).toLocaleDateString('en-US', {
    timeZone: 'UTC', month: 'short', day: 'numeric',
    year: day.slice(0, 4) === localDay().slice(0, 4) ? undefined : 'numeric'
  })
}

export function currentMonth () {
  return localDay().slice(0, 7)
}

export function monthSearch (month) {
  return month && month !== currentMonth() ? `?month=${month}` : ''
}

export function budgetMonth (params) {
  const month = params.get('month')
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(month) && month <= currentMonth() ? month : currentMonth()
}

export function monthLabel (month) {
  return new Date(month + '-01').toLocaleString('en-US', {
    timeZone: 'UTC', month: 'long', year: 'numeric'
  })
}

export function shiftMonth (month, offset) {
  const date = new Date(month + '-01')
  date.setUTCMonth(date.getUTCMonth() + offset)
  return date.toISOString().slice(0, 7)
}
