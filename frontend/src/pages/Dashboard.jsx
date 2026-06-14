// src/pages/Dashboard.jsx
import React, { useState, useEffect } from 'react'
import { getStudents, getRooms, getPendingPayments } from '../api/api'

function Dashboard() {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalRooms: 33,
    pendingPayments: 0,
  })

  useEffect(() => {
    // Load stats when page opens
    const loadStats = async () => {
      try {
        const students = await getStudents()
        const pending = await getPendingPayments()
        setStats({
          totalStudents: students.data.length,
          totalRooms: 33,
          pendingPayments: pending.data.total_pending,
        })
      } catch (error) {
        console.error('Error loading stats:', error)
      }
    }
    loadStats()
  }, [])

  return (
    <div>
      <h1>📊 Dashboard</h1>
      <p>Welcome to Hostel Management System</p>

      {/* Stats Cards */}
      <div style={styles.cardContainer}>
        <div style={{...styles.card, backgroundColor: '#4CAF50'}}>
          <h2>{stats.totalStudents}</h2>
          <p>Total Students</p>
        </div>
        <div style={{...styles.card, backgroundColor: '#2196F3'}}>
          <h2>{stats.totalRooms}</h2>
          <p>Total Rooms</p>
        </div>
        <div style={{...styles.card, backgroundColor: '#f44336'}}>
          <h2>{stats.pendingPayments}</h2>
          <p>Pending Payments</p>
        </div>
      </div>
    </div>
  )
}

const styles = {
  cardContainer: {
    display: 'flex',
    gap: '20px',
    marginTop: '30px',
  },
  card: {
    color: 'white',
    padding: '30px',
    borderRadius: '12px',
    textAlign: 'center',
    minWidth: '180px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
  },
}

export default Dashboard