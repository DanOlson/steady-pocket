import React from 'react'
import {
  BrowserRouter as Router,
  Link
} from 'react-router-dom'
import Routes from './Routes'
import ThemeToggle from './components/ThemeToggle'
import useFormReturn from './useFormReturn'
import './App.css'


function Navigation () {
  const back = useFormReturn()
  return (
    <nav className="App-header-menu">
      <ul>
        {back && (
          <li className="App-header-nav-item">
            <Link to={back}>‹ Back</Link>
          </li>
        )}
        <li className="App-header-nav-item">
          <Link to="/budgets">Budgets</Link>
        </li>
      </ul>
    </nav>
  )
}

function App() {
  return (
    <Router>
      <div className="App">
        <header className="App-header">
          <Navigation />
          <ThemeToggle />
        </header>
        <div className="content">
          <Routes />
        </div>
      </div>
    </Router>
  );
}

export default App;
