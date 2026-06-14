// src/api/api.js
import axios from 'axios'

// Base URL of our FastAPI backend
const BASE_URL = 'http://localhost:8000'

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// --- Students ---
export const getStudents = () => api.get('/students/')
export const getStudent = (id) => api.get(`/students/${id}`)
export const createStudent = (data) => api.post('/students/', data)
export const updateStudent = (id, data) => api.put(`/students/${id}`, data)
export const deleteStudent = (id) => api.delete(`/students/${id}`)

// --- Rooms ---
export const getRooms = () => api.get('/rooms/')
export const getRoomsByFloor = (floor) => api.get(`/rooms/floor/${floor}`)
export const setupRooms = () => api.post('/rooms/setup/all')

// --- Payments ---
export const getPayments = () => api.get('/payments/')
export const getPendingPayments = () => api.get('/payments/pending/all')
export const generateRent = (month) => api.post(`/payments/generate-rent/${month}`)
export const markPaid = (id) => api.put(`/payments/${id}/mark-paid`)

// --- Bills ---
export const getBills = () => api.get('/bills/')
export const createBill = (data) => api.post('/bills/', data)
export const getBillSummary = (roomId, month) => api.get(`/bills/summary/${roomId}/${month}`)

export default api