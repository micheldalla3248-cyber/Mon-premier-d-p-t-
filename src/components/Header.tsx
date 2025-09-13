import React, { useState, useEffect } from 'react'

interface HeaderProps {
  member?: { name: string; email: string; password: string }
  onLogout?: () => void
}

export default function Header({ member, onLogout }: HeaderProps) {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return document.documentElement.classList.contains('dark')
    } catch {
      return false
    }
  })

  useEffect(() => {
    if (darkMode) document.documentElement.classList.add('dark')
    else document.documentElement.classList.remove('dark')
  }, [darkMode])

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Bonjour'
    if (hour < 18) return 'Bon après-midi'
    return 'Bonsoir'
  }

  const getGreetingIcon = () => {
    const hour = new Date().getHours()
    if (hour < 12) return '🌅'
    if (hour < 18) return '☀️'
    return '🌙'
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-white/20 dark:border-gray-700/20 shadow-lg">
      <div className="container mx-auto px-6 py-4">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          {/* Logo et titre */}
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-xl">
              <span className="text-white font-bold text-xl">📋</span>
            </div>
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                TaskFlow
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">Gestionnaire de tâches moderne</p>
            </div>
          </div>

          {/* Message de bienvenue et actions */}
          <div className="flex flex-col lg:flex-row items-start lg:items-center gap-4 w-full lg:w-auto">
            {/* Message de bienvenue */}
            {member && (
              <div className="flex items-center gap-3 px-4 py-2 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-2xl border border-blue-200/50 dark:border-blue-700/50">
                <span className="text-2xl">{getGreetingIcon()}</span>
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {getGreeting()}, <span className="text-blue-600 dark:text-blue-400">{member.name}</span> !
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Prêt à être productif aujourd'hui ?
                  </p>
                </div>
              </div>
            )}
            
            {/* Actions */}
            <div className="flex items-center gap-3">
              {/* Toggle dark mode */}
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="group relative p-3 rounded-xl bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all duration-300 border border-white/20 dark:border-gray-700/20"
                title={darkMode ? 'Mode clair' : 'Mode sombre'}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
                <span className="relative text-xl transition-transform duration-300 group-hover:scale-110">
                  {darkMode ? '☀️' : '🌙'}
                </span>
              </button>

              {/* Profil utilisateur */}
              {member && (
                <div className="flex items-center gap-3 px-4 py-2 bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm rounded-2xl border border-white/20 dark:border-gray-700/20 shadow-lg">
                  <div className="w-8 h-8 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-sm font-semibold">
                      {member.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="hidden sm:block text-sm">
                    <div className="font-medium text-gray-900 dark:text-white">{member.name}</div>
                    <div className="text-gray-500 dark:text-gray-400 text-xs">{member.email}</div>
                  </div>
                </div>
              )}
              
              {/* Bouton de déconnexion */}
              {member && onLogout && (
                <button 
                  onClick={onLogout} 
                  className="group px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
                  title="Se déconnecter"
                >
                  <span className="flex items-center gap-2">
                    <span className="group-hover:rotate-12 transition-transform duration-200">🚪</span>
                    <span className="hidden sm:inline">Déconnexion</span>
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
