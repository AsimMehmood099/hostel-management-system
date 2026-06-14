// src/pages/Students.jsx
import React, { useState, useEffect } from 'react'
import { getStudents, createStudent, deleteStudent } from '../api/api'

function Students() {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    full_name: '',
    cnic: '',
    phone: '',
    emergency_contact: '',
    floor_number: 1,
    room_number: 1,
    bed_number: 1,
    joining_date: '',
    security_deposit: 5000,
    is_active: true,
  })

  // Load students when page opens
  useEffect(() => {
    loadStudents()
  }, [])

  const loadStudents = async () => {
    try {
      setLoading(true)
      const res = await getStudents()
      setStudents(res.data)
    } catch (error) {
      console.error('Error loading students:', error)
    } finally {
      setLoading(false)
    }
  }

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })
  }

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await createStudent({
        ...formData,
        floor_number: parseInt(formData.floor_number),
        room_number: parseInt(formData.room_number),
        bed_number: parseInt(formData.bed_number),
        security_deposit: parseFloat(formData.security_deposit),
      })
      alert('Student added successfully!')
      setShowForm(false)
      loadStudents()
    } catch (error) {
      alert(error.response?.data?.detail || 'Error adding student')
    }
  }

  // Handle delete
  const handleDelete = async (id, name) => {
    if (window.confirm(`Delete ${name}?`)) {
      try {
        await deleteStudent(id)
        loadStudents()
      } catch (error) {
        alert('Error deleting student')
      }
    }
  }

  if (loading) return <h2>Loading students...</h2>

  return (
    <div>
      <div style={styles.header}>
        <h1>👨‍🎓 Students</h1>
        <button
          style={styles.addBtn}
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? '✕ Cancel' : '+ Add Student'}
        </button>
      </div>

      {/* Add Student Form */}
      {showForm && (
        <div style={styles.formBox}>
          <h3>Add New Student</h3>
          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.formRow}>
              <input
                style={styles.input}
                name="full_name"
                placeholder="Full Name"
                value={formData.full_name}
                onChange={handleChange}
                required
              />
              <input
                style={styles.input}
                name="cnic"
                placeholder="CNIC (42101-1234567-1)"
                value={formData.cnic}
                onChange={handleChange}
                required
              />
            </div>
            <div style={styles.formRow}>
              <input
                style={styles.input}
                name="phone"
                placeholder="Phone Number"
                value={formData.phone}
                onChange={handleChange}
                required
              />
              <input
                style={styles.input}
                name="emergency_contact"
                placeholder="Emergency Contact"
                value={formData.emergency_contact}
                onChange={handleChange}
                required
              />
            </div>
            <div style={styles.formRow}>
              <select
                style={styles.input}
                name="floor_number"
                value={formData.floor_number}
                onChange={handleChange}
              >
                <option value={1}>Floor 1</option>
                <option value={2}>Floor 2</option>
                <option value={3}>Floor 3</option>
              </select>
              <select
                style={styles.input}
                name="room_number"
                value={formData.room_number}
                onChange={handleChange}
              >
                {[...Array(11)].map((_, i) => (
                  <option key={i+1} value={i+1}>Room {i+1}</option>
                ))}
              </select>
              <select
                style={styles.input}
                name="bed_number"
                value={formData.bed_number}
                onChange={handleChange}
              >
                <option value={1}>Bed 1</option>
                <option value={2}>Bed 2</option>
                <option value={3}>Bed 3</option>
                <option value={4}>Bed 4</option>
              </select>
            </div>
            <div style={styles.formRow}>
              <input
                style={styles.input}
                name="joining_date"
                type="date"
                value={formData.joining_date}
                onChange={handleChange}
                required
              />
              <input
                style={styles.input}
                name="security_deposit"
                type="number"
                placeholder="Security Deposit"
                value={formData.security_deposit}
                onChange={handleChange}
              />
            </div>
            <button type="submit" style={styles.submitBtn}>
              Save Student
            </button>
          </form>
        </div>
      )}

      {/* Students Table */}
      {students.length === 0 ? (
        <p>No students found. Add your first student!</p>
      ) : (
        <table style={styles.table}>
          <thead>
            <tr style={styles.tableHeader}>
              <th style={styles.th}>Name</th>
              <th style={styles.th}>CNIC</th>
              <th style={styles.th}>Phone</th>
              <th style={styles.th}>Floor</th>
              <th style={styles.th}>Room</th>
              <th style={styles.th}>Bed</th>
              <th style={styles.th}>Joining Date</th>
              <th style={styles.th}>Status</th>
              <th style={styles.th}>Action</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => (
              <tr key={student.id} style={styles.tableRow}>
                <td style={styles.td}>{student.full_name}</td>
                <td style={styles.td}>{student.cnic}</td>
                <td style={styles.td}>{student.phone}</td>
                <td style={styles.td}>{student.floor_number}</td>
                <td style={styles.td}>{student.room_number}</td>
                <td style={styles.td}>{student.bed_number}</td>
                <td style={styles.td}>{student.joining_date}</td>
                <td style={styles.td}>
                  <span style={{
                    ...styles.badge,
                    backgroundColor: student.is_active ? '#4CAF50' : '#f44336'
                  }}>
                    {student.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td style={styles.td}>
                  <button
                    style={styles.deleteBtn}
                    onClick={() => handleDelete(student.id, student.full_name)}
                  >
                    🗑 Delete
                  </button>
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
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
  },
  addBtn: {
    backgroundColor: '#4CAF50',
    color: 'white',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '16px',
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
    gap: '10px',
  },
  input: {
    flex: 1,
    padding: '10px',
    borderRadius: '6px',
    border: '1px solid #ddd',
    fontSize: '14px',
  },
  submitBtn: {
    backgroundColor: '#2196F3',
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
  th: {
    padding: '14px',
    textAlign: 'left',
  },
  td: {
    padding: '12px 14px',
    borderBottom: '1px solid #eee',
  },
  tableRow: {
    transition: 'background 0.2s',
  },
  badge: {
    color: 'white',
    padding: '4px 10px',
    borderRadius: '20px',
    fontSize: '12px',
  },
  deleteBtn: {
    backgroundColor: '#f44336',
    color: 'white',
    border: 'none',
    padding: '6px 12px',
    borderRadius: '6px',
    cursor: 'pointer',
  },
}

export default Students