import React, { useState } from 'react'
import Button from './Button'

// Vite fingerprints the entry script and stylesheets on production builds.
function assets (page) {
  const entry = page.querySelector('script[type="module"][src]')
  if (!entry || !page.getElementById('root')) throw new Error('Missing app entry')
  const styles = Array.from(page.querySelectorAll('link[rel="stylesheet"]'), link => link.getAttribute('href'))
  return JSON.stringify([entry.getAttribute('src'), ...styles])
}

export default function UpdateCheck () {
  const [status, setStatus] = useState('idle')

  async function check () {
    setStatus('checking')
    try {
      const response = await fetch('/index.html', { cache: 'no-store' })
      if (!response.ok || response.redirected) throw new Error('Could not fetch app')
      const latest = new DOMParser().parseFromString(await response.text(), 'text/html')
      setStatus(assets(document) === assets(latest) ? 'current' : 'available')
    } catch {
      setStatus('error')
    }
  }

  return (
    <div className="form-actions">
      <div role="status">
        {status === 'current' && 'Steady Pocket is up to date.'}
        {status === 'error' && 'Couldn’t check for updates. Try again.'}
        {status === 'available' && 'An update is available.'}
      </div>
      {status === 'available' ? (
        <Button onClick={() => window.location.replace(`/budgets?refresh=${Date.now()}`)}>
          Reload to update
        </Button>
      ) : (
        <Button variant="quiet" onClick={check} disabled={status === 'checking'}>
          {status === 'checking' ? 'Checking…' : 'Check for updates'}
        </Button>
      )}
    </div>
  )
}
