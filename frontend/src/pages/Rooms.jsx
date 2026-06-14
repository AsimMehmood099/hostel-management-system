// src/pages/Rooms.jsx
import React, { useState, useEffect } from 'react'
import { getRooms, getRoomsByFloor } from '../api/api'

function Rooms() {
  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedFloor, setSelectedFloor] = useState('all')

  useEffect(() => {
    loadRooms()
  }, [])

  const loadRooms = async () => {
    try {
      setLoading(true)
      const res = await getRooms()
      setRooms(res.data)
    } catch (error) {
      console.error('Error loading rooms:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadByFloor = async (floor) => {
    try {
      setLoading(true)
      setSelectedFloor(floor)
      if (floor === 'all') {
        const res = await getRooms()
        setRooms(res.data)
      } else {
        const res = await getRoomsByFloor(floor)
        setRooms(res.data.rooms)
      }
    } catch (error) {
      console.error('Error loading rooms:', error)
    } finally {
      setLoading(false)
    }
  }

  // Calculate summary stats
  const totalOccupied = rooms.filter(r => r.current_occupants > 0).length
  const totalVacant = rooms.filter(r => r.current_occupants === 0).length
  const totalFull = rooms.filter(r => r.current_occupants >= r.max_beds).length

  if (loading) return <h2>Loading rooms...</h2>

  return (
    <div>
      <h1>🏠 Rooms</h1>

      {/* Summary Cards */}
      <div style={styles.cardRow}>
        <div style={{...styles.card, backgroundColor: '#2196F3'}}>
          <h2>{rooms.length}</h2>
          <p>Total Rooms</p>
        </div>
        <div style={{...styles.card, backgroundColor: '#4CAF50'}}>
          <h2>{totalOccupied}</h2>
          <p>Occupied</p>
        </div>
        <div style={{...styles.card, backgroundColor: '#FF9800'}}>
          <h2>{totalVacant}</h2>
          <p>Vacant</p>
        </div>
        <div style={{...styles.card, backgroundColor: '#f44336'}}>
          <h2>{totalFull}</h2>
          <p>Full</p>
        </div>
      </div>

      {/* Floor Filter Buttons */}
      <div style={styles.filterRow}>
        <span style={styles.filterLabel}>Filter by Floor:</span>
        {['all', 1, 2, 3].map(floor => (
          <button
            key={floor}
            style={{
              ...styles.filterBtn,
              backgroundColor: selectedFloor === floor ? '#1a1a2e' : '#ddd',
              color: selectedFloor === floor ? 'white' : 'black',
            }}
            onClick={() => loadByFloor(floor)}
          >
            {floor === 'all' ? 'All Floors' : `Floor ${floor}`}
          </button>
        ))}
      </div>

      {/* Rooms Table */}
      <table style={styles.table}>
        <thead>
          <tr style={styles.tableHeader}>
            <th style={styles.th}>Floor</th>
            <th style={styles.th}>Room</th>
            <th style={styles.th}>Meter No.</th>
            <th style={styles.th}>Max Beds</th>
            <th style={styles.th}>Occupied</th>
            <th style={styles.th}>Rent/Room</th>
            <th style={styles.th}>Rent/Student</th>
            <th style={styles.th}>Status</th>
          </tr>
        </thead>
        <tbody>
          {rooms.map((room) => {
            const isFull = room.current_occupants >= room.max_beds
            const isEmpty = room.current_occupants === 0
            const statusColor = isFull ? '#f44336' : isEmpty ? '#4CAF50' : '#FF9800'
            const statusText = isFull ? 'Full' : isEmpty ? 'Vacant' : 'Partial'

            return (
              <tr key={room.id} style={styles.tableRow}>
                <td style={styles.td}>Floor {room.floor_number}</td>
                <td style={styles.td}>Room {room.room_number}</td>
                <td style={styles.td}>{room.meter_number}</td>
                <td style={styles.td}>{room.max_beds}</td>
                <td style={styles.td}>
                  {room.current_occupants}/{room.max_beds}
                </td>
                <td style={styles.td}>Rs. {room.rent_per_room}</td>
                <td style={styles.td}>
                  Rs. {room.rent_per_student.toFixed(0)}
                </td>
                <td style={styles.td}>
                  <span style={{
                    ...styles.badge,
                    backgroundColor: statusColor
                  }}>
                    {statusText}
                  </span>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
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
    minWidth: '130px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
  },
  filterRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '20px',
  },
  filterLabel: {
    fontWeight: 'bold',
    fontSize: '14px',
  },
  filterBtn: {
    padding: '8px 16px',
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
}

export default Rooms