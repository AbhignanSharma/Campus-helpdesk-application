import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Navbar from './components/Navbar'

import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import MyRequests from './pages/MyRequests'
import NewRequest from './pages/NewRequest'
import RequestDetail from './pages/RequestDetail'
import AllRequests from './pages/AllRequests'
import AssignedToMe from './pages/AssignedToMe'
import Reports from './pages/Reports'
import AdminUsers from './pages/AdminUsers'
import AdminFacilities from './pages/AdminFacilities'
import Help from './pages/Help'

function Layout({ children }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main>{children}</main>
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/" element={
            <ProtectedRoute>
              <Layout><Dashboard /></Layout>
            </ProtectedRoute>
          } />

          <Route path="/requests" element={
            <ProtectedRoute roles={['REQUEST_CREATOR']}>
              <Layout><MyRequests /></Layout>
            </ProtectedRoute>
          } />

          <Route path="/requests/new" element={
            <ProtectedRoute roles={['REQUEST_CREATOR']}>
              <Layout><NewRequest /></Layout>
            </ProtectedRoute>
          } />

          <Route path="/requests/all" element={
            <ProtectedRoute roles={['ADMIN', 'FACILITY_HEAD']}>
              <Layout><AllRequests /></Layout>
            </ProtectedRoute>
          } />

          <Route path="/requests/:id" element={
            <ProtectedRoute>
              <Layout><RequestDetail /></Layout>
            </ProtectedRoute>
          } />

          <Route path="/assigned" element={
            <ProtectedRoute roles={['ASSIGNEE']}>
              <Layout><AssignedToMe /></Layout>
            </ProtectedRoute>
          } />

          <Route path="/reports" element={
            <ProtectedRoute roles={['ADMIN', 'FACILITY_HEAD']}>
              <Layout><Reports /></Layout>
            </ProtectedRoute>
          } />

          <Route path="/admin/users" element={
            <ProtectedRoute roles={['ADMIN']}>
              <Layout><AdminUsers /></Layout>
            </ProtectedRoute>
          } />

          <Route path="/admin/facilities" element={
            <ProtectedRoute roles={['ADMIN']}>
              <Layout><AdminFacilities /></Layout>
            </ProtectedRoute>
          } />

          <Route path="/help" element={
            <ProtectedRoute>
              <Layout><Help /></Layout>
            </ProtectedRoute>
          } />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
