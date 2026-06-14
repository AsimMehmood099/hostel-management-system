// src/pages/Bills.jsx
import React, { useState, useEffect } from 'react'
import { getBills, createBill } from '../api/api'

function Bills() {
  const [bills, setBills] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    room_id: 'F1-R1',
    month: 'June-2026',
    previous_reading: '',
    current_reading: '',
    rate_per_unit: 50,
    bill_date: new Date().toISOString().split('T')[0],
  })

  useEffect(() => {
    loadBills()
  }, [])

  const loadBills = async () => {
    try {
      setLoading(true)
      const res = await getBills()
      setBills(res.data)
    } catch (error) {
      console.error('Error loading bills:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await createBill({
        ...formData,
        previous_reading: parseFloat(formData.previous_reading),
        current_reading: parseFloat(formData.current_reading),
        rate_per_unit: parseFloat(formData.rate_per_unit),
      })
      alert('✅ Bill created successfully!')
      setShowForm(false)
      loadBills()
    } catch (error) {
      alert(error.response?.data?.detail || 'Error creating bill')
    }
  }

  // Generate room options F1-R1 to F3-R11
  const roomOptions = []
  for (let f = 1; f <= 3; f++) {
    for (let r = 1; r <= 11; r++) {
      roomOptions.push(`F${f}-R${r}`)
    }
  }

  // Calculate totals
  const totalBilled = bills.reduce((sum, b) => sum + b.total_bill, 0)

  if (loading) return <h2>Loading bills...</h2>

  return (
    <div>
      <div style={styles.header}>
        <h1>⚡ Electricity Bills</h1>
        <button
          style={styles.addBtn}
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? '✕ Cancel' : '+ Add Bill'}
        </button>
      </div>

      {/* Summary Cards */}
      <div style={styles.cardRow}>
        <div style={{...styles.card, backgroundColor: '#FF9800'}}>
          <h2>{bills.length}</h2>
          <p>Total Bills</p>
        </div>
        <div style={{...styles.card, backgroundColor: '#f44336'}}>
          <h2>Rs. {totalBilled.toLocaleString()}</h2>
          <p>Total Billed</p>
        </div>
      </div>

      {/* Add Bill Form */}
      {showForm && (
        <div style={styles.formBox}>
          <h3>Add Electricity Bill</h3>
          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.formRow}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Room</label>
                <select
                  style={styles.input}
                  name="room_id"
                  value={formData.room_id}
                  onChange={handleChange}
                >
                  {roomOptions.map(r => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Month</label>
                <input
                  style={styles.input}
                  name="month"
                  placeholder="e.g. June-2026"
                  value={formData.month}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div style={styles.formRow}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Previous Reading (units)</label>
                <input
                  style={styles.input}
                  name="previous_reading"
                  type="number"
                  placeholder="e.g. 100"
                  value={formData.previous_reading}
                  onChange={handleChange}
                  required
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Current Reading (units)</label>
                <input
                  style={styles.input}
                  name="current_reading"
                  type="number"
                  placeholder="e.g. 250"
                  value={formData.current_reading}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div style={styles.formRow}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Rate per Unit (PKR)</label>
                <input
                  style={styles.input}
                  name="rate_per_unit"
                  type="number"
                  value={formData.rate_per_unit}
                  onChange={handleChange}
                  required
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Bill Date</label>
                <input
                  style={styles.input}
                  name="bill_date"
                  type="date"
                  value={formData.bill_date}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {/* Live Calculation Preview */}
            {formData.previous_reading && formData.current_reading && (
              <div style={styles.preview}>
                <h4>📊 Bill Preview</h4>
                <p>Units Consumed: <strong>{formData.current_reading - formData.previous_reading}</strong></p>
                <p>Total Bill: <strong>Rs. {((formData.current_reading - formData.previous_reading) * formData.rate_per_unit).toLocaleString()}</strong></p>
              </div>
            )}

            <button type="submit" style={styles.submitBtn}>
              Save Bill
            </button>
          </form>
        </div>
      )}

      {/* Bills Table */}
      {bills.length === 0 ? (
        <p>No bills found. Add your first electricity bill!</p>
      ) : (
        <table style={styles.table}>
          <thead>
            <tr style={styles.tableHeader}>
              <th style={styles.th}>Room</th>
              <th style={styles.th}>Month</th>
              <th style={styles.th}>Previous</th>
              <th style={styles.th}>Current</th>
              <th style={styles.th}>Units</th>
              <th style={styles.th}>Rate/Unit</th>
              <th style={styles.th}>Total Bill</th>
              <th style={styles.th}>Per Student</th>
              <th style={styles.th}>Date</th>
            </tr>
          </thead>
          <tbody>
            {bills.map((bill) => (
              <tr key={bill.id} style={styles.tableRow}>
                <td style={styles.td}>{bill.room_id}</td>
                <td style={styles.td}>{bill.month}</td>
                <td style={styles.td}>{bill.previous_reading}</td>
                <td style={styles.td}>{bill.current_reading}</td>
                <td style={styles.td}>
                  <strong>{bill.units_consumed}</strong>
                </td>
                <td style={styles.td}>Rs. {bill.rate_per_unit}</td>
                <td style={styles.td}>
                  <strong style={{color: '#f44336'}}>
                    Rs. {bill.total_bill.toLocaleString()}
                  </strong>
                </td>
                <td style={styles.td}>
                  <strong style={{color: '#2196F3'}}>
                    Rs. {bill.per_student_bill.toLocaleString()}
                  </strong>
                </td>
                <td style={styles.td}>{bill.bill_date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

const styles = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
  },
  addBtn: {
    backgroundColor: '#FF9800',
    color: 'white',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '16px',
  },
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
  formBox: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '12px',
    marginBottom: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
  },
  formRow: {
    display: 'flex',
    gap: '15px',
  },
  formGroup: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '5px',
  },
  label: {
    fontSize: '13px',
    fontWeight: 'bold',
    color: '#555',
  },
  input: {
    padding: '10px',
    borderRadius: '6px',
    border: '1px solid #ddd',
    fontSize: '14px',
  },
  preview: {
    backgroundColor: '#f0f7ff',
    padding: '15px',
    borderRadius: '8px',
    border: '1px solid #2196F3',
  },
  submitBtn: {
    backgroundColor: '#FF9800',
    color: 'white',
    border: 'none',
    padding: '12px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '16px',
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
}

export default Bills