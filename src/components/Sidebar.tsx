import React, { useState } from 'react'

interface SidebarProps {
  activeView: string
  setActiveView: (view: string) => void
  taskStats: {
    total: number
    completed: number
    pending: number
    urgent: number
  }
  members: string[]
  categories: string[]
  onCollapseChange?: (isCollapsed: boolean) => void
}

export default function Sidebar({ activeView, setActiveView, taskStats, members, categories, onCollapseChange }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false)

  const handleCollapseToggle = () => {
    const newCollapsedState = !isCollapsed
    setIsCollapsed(newCollapsedState)
    onCollapseChange?.(newCollapsedState)
  }

  const navigationItems = [
    {
      id: 'dashboard',
      label: 'Tableau de bord',
      icon: '📊',
      description: 'Vue d\'ensemble',
      color: 'from-blue-500 to-blue-600'
    },
    {
      id: 'tasks',
      label: 'Assignation',
      icon: '📋',
      description: `${taskStats.total} tâches`,
      color: 'from-purple-500 to-purple-600'
    },
    {
      id: 'categories',
      label: 'Catégories',
      icon: '📂',
      description: `${categories.length} catégories`,
      color: 'from-green-500 to-green-600'
    },
    {
      id: 'members',
      label: 'Membres',
      icon: '👥',
      description: `${members.length} membres`,
      color: 'from-orange-500 to-orange-600'
    },
    {
      id: 'assignment',
      label: 'Gérer les tâches',
      icon: '🎯',
      description: 'Réassignation',
      color: 'from-pink-500 to-pink-600'
    },
    {
      id: 'urgent',
      label: 'Tâches urgentes',
      icon: '🔥',
      description: `${taskStats.urgent} urgentes`,
      color: 'from-red-500 to-red-600'
    },
    {
      id: 'completed',
      label: 'Terminées',
      icon: '✅',
      description: `${taskStats.completed} terminées`,
      color: 'from-emerald-500 to-emerald-600'
    },
    {
      id: 'analytics',
      label: 'Statistiques',
      icon: '📈',
      description: 'Analyses détaillées',
      color: 'from-indigo-500 to-indigo-600'
    }
  ]

  return (
    <>
      {/* Sidebar Desktop */}
      <div className={`hidden lg:flex flex-col fixed left-0 top-20 bottom-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-r border-white/20 dark:border-gray-700/20 shadow-2xl transition-all duration-300 z-40 ${
        isCollapsed ? 'w-20' : 'w-80'
      }`}>
        {/* Header de la sidebar */}
        <div className="p-6 border-b border-white/20 dark:border-gray-700/20">
          <div className="flex items-center justify-between">
            {!isCollapsed && (
              <div>
                <h2 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Navigation
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  Accès rapide aux fonctionnalités
                </p>
              </div>
            )}
            <button
              onClick={handleCollapseToggle}
              className="p-2 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all duration-200 transform hover:scale-110"
              title={isCollapsed ? 'Développer' : 'Réduire'}
            >
              <span className={`transform transition-transform duration-200 ${isCollapsed ? 'rotate-180' : ''}`}>
                ⬅️
              </span>
            </button>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto py-6">
          <nav className="space-y-2 px-4">
            {navigationItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id)}
                className={`group relative w-full flex items-center gap-4 p-4 rounded-2xl transition-all duration-300 transform hover:scale-[1.02] ${
                  activeView === item.id
                    ? `bg-gradient-to-r ${item.color} text-white shadow-lg shadow-${item.color.split('-')[1]}-500/25`
                    : 'bg-gray-50/50 dark:bg-gray-800/50 hover:bg-white/80 dark:hover:bg-gray-700/80 text-gray-700 dark:text-gray-300'
                }`}
              >
                <div className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 ${
                  activeView === item.id
                    ? 'bg-white/20 backdrop-blur-sm'
                    : 'bg-gray-200 dark:bg-gray-700 group-hover:bg-gray-300 dark:group-hover:bg-gray-600'
                }`}>
                  <span className="text-lg">{item.icon}</span>
                </div>
                
                {!isCollapsed && (
                  <div className="flex-1 text-left">
                    <div className="font-semibold">{item.label}</div>
                    <div className={`text-sm ${
                      activeView === item.id
                        ? 'text-white/80'
                        : 'text-gray-500 dark:text-gray-400'
                    }`}>
                      {item.description}
                    </div>
                  </div>
                )}

                {/* Indicateur actif */}
                {activeView === item.id && (
                  <div className="absolute right-0 top-1/2 transform -translate-y-1/2 w-1 h-8 bg-white rounded-l-full"></div>
                )}
              </button>
            ))}
          </nav>
        </div>

      </div>

      {/* Sidebar Mobile - Bottom Navigation */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/90 dark:bg-gray-900/90 backdrop-blur-xl border-t border-white/20 dark:border-gray-700/20 shadow-2xl">
        <div className="flex items-center justify-around py-2">
          {navigationItems.slice(0, 5).map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id)}
              className={`flex flex-col items-center gap-1 p-3 rounded-xl transition-all duration-200 ${
                activeView === item.id
                  ? `bg-gradient-to-r ${item.color} text-white shadow-lg`
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              <span className="text-xs font-medium">{item.label.split(' ')[0]}</span>
            </button>
          ))}
        </div>
      </div>
    </>
  )
}
