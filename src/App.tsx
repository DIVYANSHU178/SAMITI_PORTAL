import React, { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import Dashboard from './pages/Dashboard'
import Members from './pages/Members'
import YearlyRecords from './pages/YearlyRecords'
import MonthlyRecords from './pages/MonthlyRecords'
import Loans from './pages/Loans'
import MigrationPreview from './pages/MigrationPreview'
import Settings from './pages/Settings'
import Reports from './pages/Reports'
import Login from './pages/Login'
import Welcome from './pages/Welcome'
import ContactAdmin from './pages/ContactAdmin'
import { supabase } from './lib/supabase'
import { useAuthStore } from './store/authStore'

function App() {
  const { setSession, session, loading } = useAuthStore()

  useEffect(() => {
    // Check initial session
    supabase.auth.getSession()
      .then(({ data: { session } }) => {
        setSession(session)
      })
      .catch((err) => {
        console.error('Session check failed:', err)
        // Ensure loading is false even on error so user can try to login
        useAuthStore.setState({ loading: false })
      })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => subscription.unsubscribe()
  }, [setSession])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="w-12 h-12 border-4 border-blue-600/30 border-t-blue-600 rounded-full animate-spin"></div>
      </div>
    )
  }

  return (
    <Routes>
      <Route path="/login" element={session ? <Navigate to="/welcome" /> : <Login />} />
      <Route path="/welcome" element={session ? <Welcome /> : <Navigate to="/login" />} />
      <Route path="/contact-admin" element={<ContactAdmin />} />
      
      <Route path="/" element={session ? <MainLayout /> : <Navigate to="/login" />}>
        <Route index element={<Dashboard />} />
        <Route path="members" element={<Members />} />
        <Route path="yearly" element={<YearlyRecords />} />
        <Route path="monthly" element={<MonthlyRecords />} />
        <Route path="loans" element={<Loans />} />
        <Route path="migration" element={<MigrationPreview />} />
        <Route path="settings" element={<Settings />} />
        <Route path="reports" element={<Reports />} />
      </Route>

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}

export default App
