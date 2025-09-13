import React, { useState } from 'react'
import Home from './pages/Home'
import Auth from './components/Auth'
import Header from './components/Header'
import { apiService } from './services/apiService'

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem('isLoggedIn') === 'true'
  })
  const [member, setMember] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('member') || 'null')
    } catch {
      return null
    }
  })

  const handleLogin = (m: { name: string; email: string; password: string }) => {
    setIsLoggedIn(true)
    setMember(m)
    localStorage.setItem('isLoggedIn', 'true')
    localStorage.setItem('member', JSON.stringify(m))
  }

  const handleLogout = async () => {
    try {
      await apiService.logout()
    } catch (err) {
      console.error('Erreur lors de la déconnexion:', err)
    }
    
    setIsLoggedIn(false)
    setMember(null)
    localStorage.removeItem('isLoggedIn')
    localStorage.removeItem('member')
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-white relative">
      {/* Header moderne */}
      <Header member={isLoggedIn ? member : undefined} onLogout={isLoggedIn ? handleLogout : undefined} />
      
      {/* Dashboard en arrière-plan */}
      <div className={`${!isLoggedIn ? 'opacity-30 pointer-events-none' : ''} transition-opacity duration-500 pt-20`}>
        <Home member={member || { name: 'Invité', email: 'demo@example.com', password: '' }} />
      </div>
      
      {/* Overlay du formulaire d'authentification */}
      {!isLoggedIn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <Auth onLogin={handleLogin} />
        </div>
      )}
    </div>
  )
}
