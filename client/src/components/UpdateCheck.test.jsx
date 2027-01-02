import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { vi } from 'vitest'
import UpdateCheck from './UpdateCheck'

function page (script = 'one', style = 'one') {
  return `<link rel="stylesheet" href="/assets/${style}.css">
    <script type="module" src="/assets/${script}.js"></script><div id="root"></div>`
}

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn())
  document.body.innerHTML = page()
  render(<UpdateCheck />, { container: document.getElementById('root') })
})

afterEach(() => {
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

function check (html) {
  fetch.mockResolvedValueOnce({ ok: true, text: async () => html })
  fireEvent.click(screen.getByText('Check for updates'))
}

test('bypasses cached HTML and reports the current build', async () => {
  check(page())
  expect(fetch).toHaveBeenCalledWith('/index.html', { cache: 'no-store' })
  expect(await screen.findByText(/up to date/)).toBeInTheDocument()
})

test.each([page('two'), page('one', 'two')])('offers a reload for changed assets', async html => {
  check(html)
  expect(await screen.findByRole('button', { name: 'Reload to update' })).toBeInTheDocument()
})

test('allows retry after a network error or an unexpected page', async () => {
  fetch.mockRejectedValueOnce(new Error('Offline'))
  fireEvent.click(screen.getByText('Check for updates'))
  await screen.findByText(/Try again/)
  check('<html>Sign in</html>')
  await screen.findByText(/Try again/)
  check(page())
  await screen.findByText(/up to date/)
})
