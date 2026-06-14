// src/pages/Payments.jsx
import React, { useState, useEffect } from 'react'
import { getPayments, getPendingPayments, generateRent, markPaid } from '../api/api'

function Payments() {
  const [payments, setPayments] = useState([])
  const [pendingCount, setPendingCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState('all') // 'all' or 'pending'
  const [month, setMonth] = useState('June-2026')

  useEffect(() => {
    loadPayments()
  }, [])

  const loadPayments = async () => {
    try {
      setLoading(true)
      const [allRes, pendingRes] = await Promise.all([
        getPayments(),
        getPendingPayments()
      ])
      setPayments(allRes.data)
      setPendingCount(pendingRes.data.total_pending)
    } catch (error) {
      console.error('Error loading payments:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadPending = async () => {
    try {
      setLoading(true)
      setView('pending')
      const res = await getPendingPayments()
      setPayments(res.data.payments)
      setPendingCount(res.data.total_pending)
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadAll = async () => {
    try {
      setLoading(true)
      setView('all')
      const res = await getPayments()
      setPayments(res.data)
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleGenerateRent = async () => {
    if (!month) return alert('Please enter a month!')
    try {
      const res = await generateRent(month)
      alert(`✅ ${res.data.message}\nCreated: ${res.data.created}\nSkipped: ${res.data.skipped}`)
      loadPayments()
    } catch (error) {
      alert(error.response?.data?.detail || 'Error generating rent')
    }
  }

  const handleMarkPaid = async (id, studentName) => {
    if (window.confirm(`Mark payment as paid for ${studentName}?`)) {
      try {
        await markPaid(id)
        loadPayments()
        alert('✅ Payment marked as paid!')
      } catch (error) {
        alert('Error updating payment')
      }
    }
  }

  // Calculate totals
  const totalCollected = payments
    .filter(p => p.is_paid)
    .reduce((sum, p) => sum + p.amount, 0)

  const totalPending = payments
    .filter(p => !p.is_paid)
    .reduce((sum, p) => sum + p.amount, 0)

  if (loading) return <h2>Loading payments...</h2>

  return (
    <div>
      <h1>💰 Payments</h1>

      {/* Summary Cards */}
      <div style={styles.cardRow}>
        <div style={{...styles.card, backgroundColor: '#4CAF50'}}>
          <h2>Rs. {totalCollected.toLocaleString()}</h2>
          <p>Total Collected</p>
        </div>
        <div style={{...styles.card, backgroundColor: '#f44336'}}>
          <h2>Rs. {totalPending.toLocaleString()}</h2>
          <p>Total Pending</p>
        </div>
        <div style={{...styles.card, backgroundColor: '#FF9800'}}>
          <h2>{pendingCount}</h2>
          <p>Pending Payments</p>
        </div>
      </div>

      {/* Generate Rent Section */}
      <div style={styles.generateBox}>
        <h3>🔄 Generate Monthly Rent</h3>
        <div style={styles.generateRow}>
          <input
            style={styles.input}
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            placeholder="e.g. June-2026"
          />
          <button
            style={styles.generateBtn}
            onClick={handleGenerateRent}
          >
            Generate Rent for All Students
          </button>
        </div>
        <small style={{color: '#666'}}>
          This auto-calculates rent per student based on roommates
        </small>
      </div>

      {/* View Toggle */}
      <div style={styles.toggleRow}>
        <button
          style={{
            ...styles.toggleBtn,
            backgroundColor: view === 'all' ? '#1a1a2e' : '#ddd',
            color: view === 'all' ? 'white' : 'black',
          }}
          onClick={loadAll}
        >
          All Payments
        </button>
        <button
          style={{
            ...styles.toggleBtn,
            backgroundColor: view === 'pending' ? '#f44336' : '#ddd',
            color: view === 'pending' ? 'white' : 'black',
          }}
          onClick={loadPending}
        >
          Pending Only ({pendingCount})
        </button>
      </div>

      {/* Payments Table */}
      {payments.length === 0 ? (
        <p>No payments found. Generate rent first!</p>
      ) : (
        <table style={styles.table}>
          <thead>
            <tr style={styles.tableHeader}>
              <th style={styles.th}>Student</th>
              <th style={styles.th}>Room</th>
              <th style={styles.th}>Month</th>
              <th style={styles.th}>Type</th>
              <th style={styles.th}>Amount</th>
              <th style={styles.th}>Date</th>
              <th style={styles.th}>Status</th>
              <th style={styles.th}>Action</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((payment) => (
              <tr key={payment.id} style={styles.tableRow}>
                <td style={styles.td}>
                  {payment.student_name || payment.student_id}
                </td>
                <td style={styles.td}>{payment.room_id}</td>
                <td style={styles.td}>{payment.month}</td>
                <td style={styles.td}>
                  <span style={{
                    ...styles.typeBadge,
                    backgroundColor:
                      payment.payment_type === 'rent' ? '#2196F3' :
                      payment.payment_type === 'electricity' ? '#FF9800' : '#9C27B0'
                  }}>
                    {payment.payment_type}
                  </span>
                </td>
                <td style={styles.td}>Rs. {payment.amount.toLocaleString()}</td>
                <td style={styles.td}>{payment.payment_date}</td>
                <td style={styles.td}>
                  <span style={{
                    ...styles.badge,
                    backgroundColor: payment.is_paid ? '#4CAF50' : '#f44336'
                  }}>
                    {payment.is_paid ? '✅ Paid' : '⏳ Pending'}
                  </span>
                </td>
                <td style={styles.td}>
                  {!payment.is_paid && (
                    <button
                      style={styles.paidBtn}
                      onClick={() => handleMarkPaid(
                        payment.id,
                        payment.student_name || 'Student'
                      )}
                    >
                      Mark Paid
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

const styles = {
  cardRow: {
    display: 'flex',
    gap: '15px',
    marginBottom: '25px',
    marginTop: '20px',
  },
  card: {
    color: 'white',
    padding: '20px 30px',
    borderRadius: '12px',
    textAlign: 'center',
    minWidth: '160px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
  },
  generateBox: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '12px',
    marginBottom: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  generateRow: {
    display: 'flex',
    gap: '10px',
    marginTop: '10px',
    marginBottom: '8px',
  },
  input: {
    padding: '10px',
    borderRadius: '6px',
    border: '1px solid #ddd',
    fontSize: '14px',
    width: '200px',
  },
  generateBtn: {
    backgroundColor: '#4CAF50',
    color: 'white',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
  },
  toggleRow: {
    display: 'flex',
    gap: '10px',
    marginBottom: '20px',
  },
  toggleBtn: {
    padding: '8px 20px',
    borderRadius: '6px',
    border: 'none',
    cursor: 'pointer',
    fontSize: '14px',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    backgroundColor: 'white',
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  tableHeader: {
    backgroundColor: '#1a1a2e',
    color: 'white',
  },
  th: { padding: '14px', textAlign: 'left' },
  td: { padding: '12px 14px', borderBottom: '1px solid #eee' },
  tableRow: { transition: 'background 0.2s' },
  badge: {
    color: 'white',
    padding: '4px 10px',
    borderRadius: '20px',
    fontSize: '12px',
  },
  typeBadge: {
    color: 'white',
    padding: '4px 10px',
    borderRadius: '20px',
    fontSize: '12px',
  },
  paidBtn: {
    backgroundColor: '#4CAF50',
    color: 'white',
    border: 'none',
    padding: '6px 12px',
    borderRadius: '6px',
    cursor: 'pointer',
  },
}

export default Payments