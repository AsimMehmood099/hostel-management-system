// src/App.jsx
import React from 'react'
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom'

// Pages
import Dashboard from './pages/Dashboard'
import Students from './pages/Students'
import Rooms from './pages/Rooms'
import Payments from './pages/Payments'
import Bills from './pages/Bills'

function App() {
  return (
    <Router>
      <div style={styles.container}>

        {/* Sidebar Navigation */}
        <nav style={styles.sidebar}>
          <h2 style={styles.logo}>🏨 HMS</h2>
          <ul style={styles.navList}>
            <li><Link to="/" style={styles.navLink}>📊 Dashboard</Link></li>
            <li><Link to="/students" style={styles.navLink}>👨‍🎓 Students</Link></li>
            <li><Link to="/rooms" style={styles.navLink}>🏠 Rooms</Link></li>
            <li><Link to="/payments" style={styles.navLink}>💰 Payments</Link></li>
            <li><Link to="/bills" style={styles.navLink}>⚡ Bills</Link></li>
          </ul>
        </nav>

        {/* Main Content */}
        <main style={styles.main}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/students" element={<Students />} />
            <Route path="/rooms" element={<Rooms />} />
            <Route path="/payments" element={<Payments />} />
            <Route path="/bills" element={<Bills />} />
          </Routes>
        </main>

      </div>
    </Router>
  )
}

// Simple inline styles
const styles = {
  container: {
    display: 'flex',
    minHeight: '100vh',
    fontFamily: 'Arial, sans-serif',
  },
  sidebar: {
    width: '220px',
    backgroundColor: '#1a1a2e',
    color: 'white',
    padding: '20px',
  },
  logo: {
    color: '#e94560',
    marginBottom: '30px',
    fontSize: '24px',
  },
  navList: {
    listStyle: 'none',
    padding: 0,
  },
  navLink: {
    color: 'white',
    textDecoration: 'none',
    display: 'block',
    padding: '12px 10px',
    borderRadius: '8px',
    marginBottom: '8px',
    fontSize: '16px',
  },
  main: {
    flex: 1,
    backgroundColor: '#f0f2f5',
    padding: '30px',
  },
}

export default App