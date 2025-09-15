 import React, { useState, useEffect } from 'react'
import Header from '../components/Header'
import ManageLists from '../components/ManageLists'
import TodoForm from '../components/TodoForm'
import TodoList from '../components/TodoList'
import TaskAssignment from '../components/TaskAssignment'
import Sidebar from '../components/Sidebar'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { useApiService } from '../hooks/useApiService'

export type Priority = 'Urgente' | 'Moyenne' | 'Basse'

export interface Todo {
  id: number
  title: string
  priority: Priority
  isDone: boolean
  member: string
  categorie: string
  deadline?: string
  createdAt?: number
}



export default function Home({ member }: { member?: { name: string; email: string; password: string } }) {
  // Catégories fixes côté frontend
  const categories = ['Travail', 'Personnel', 'Urgent', 'Projet']
  
  // Utilisation du service API
  const apiService = useApiService()
  
  // Récupération des membres depuis l'API
  const members = apiService.members || []
  
  const [groupBy, setGroupBy] = useLocalStorage<string>('groupBy', 'none')
  const [currentPage, setCurrentPage] = useLocalStorage<number>('currentPage', 1)
  const tasksPerPage = 5
  const [selectedTodos, setSelectedTodos] = useState<number[]>([])
  const [activeView, setActiveView] = useLocalStorage<string>('activeView', 'dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  // Écouter l'événement pour afficher les tâches assignées
  useEffect(() => {
    const handleShowAssignedTasks = () => {
      setActiveView('assigned')
    }
    window.addEventListener('showAssignedTasks', handleShowAssignedTasks)
    return () => window.removeEventListener('showAssignedTasks', handleShowAssignedTasks)
  }, [setActiveView])

  // Récupération directe des tâches depuis l'API
  const allTodos = apiService.tasks || []

  // Pagination
  const indexOfLastTask = currentPage * tasksPerPage
  const indexOfFirstTask = indexOfLastTask - tasksPerPage
  const paginatedTodos = allTodos.slice(indexOfFirstTask, indexOfLastTask)
  const totalPages = Math.max(1, Math.ceil(allTodos.length / tasksPerPage))

  if (!member) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <h2 className="text-xl font-bold text-red-600">Accès refusé</h2>
        <p>Vous devez être connecté pour accéder à cette page.</p>
      </div>
    )
  }
  // Calcul des statistiques pour la sidebar
  const taskStats = {
    total: allTodos.length,
    completed: allTodos.filter(t => t.isDone).length,
    pending: allTodos.filter(t => !t.isDone).length,
    urgent: allTodos.filter(t => t.priority === 'Urgente' && !t.isDone).length
  }


  // Fonction pour rendre le contenu selon la vue active
  const renderContent = () => {
    switch (activeView) {
      case 'dashboard':
        return (
          <div className="space-y-8">
            {/* Message de bienvenue */}
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">🏠 Tableau de Bord</h2>
              <p className="text-gray-600 dark:text-gray-400">Vue d'ensemble de vos tâches et projets</p>
            </div>

            {/* Graphiques et analyses */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm rounded-3xl p-6 border border-white/20 dark:border-gray-700/20 shadow-xl">
                <h3 className="text-xl font-bold mb-4">Répartition par membre</h3>
                <div className="space-y-3">
                  {members.map(member => {
                    const memberTasks = allTodos.filter(t => t.member === member && !t.isDone)
                    return (
                      <div key={member} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
                        <span className="font-medium">👤 {member}</span>
                        <span className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-3 py-1 rounded-full text-sm font-semibold">
                          {memberTasks.length}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm rounded-3xl p-6 border border-white/20 dark:border-gray-700/20 shadow-xl">
                <h3 className="text-xl font-bold mb-4">Répartition par catégorie</h3>
                <div className="space-y-3">
                  {categories.map(category => {
                    const categoryTasks = allTodos.filter(t => t.categorie === category && !t.isDone)
                    return (
                      <div key={category} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
                        <span className="font-medium">📂 {category}</span>
                        <span className="bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 px-3 py-1 rounded-full text-sm font-semibold">
                          {categoryTasks.length}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Tâches récentes */}
            <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm rounded-3xl p-6 border border-white/20 dark:border-gray-700/20 shadow-xl">
              <h3 className="text-xl font-bold mb-4">Tâches récentes</h3>
              <div className="space-y-3">
                {allTodos.slice(0, 5).map(task => (
                  <div key={task.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
                    <div className="flex items-center gap-3">
                      <span className={`w-3 h-3 rounded-full ${
                        task.priority === 'Urgente' ? 'bg-red-500' :
                        task.priority === 'Moyenne' ? 'bg-yellow-500' : 'bg-green-500'
                      }`}></span>
                      <span className={`font-medium ${task.isDone ? 'line-through text-gray-500' : ''}`}>
                        {task.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-600 dark:text-gray-400">👤 {task.member}</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        task.isDone ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'
                      }`}>
                        {task.isDone ? 'Terminée' : 'En cours'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )

      case 'tasks':
        return (
          <div className="space-y-8">
            <TodoForm apiService={apiService} members={members} categories={categories} />
            <div className="text-center py-12">
              <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm rounded-3xl p-8 border border-white/20 dark:border-gray-700/20 shadow-xl max-w-md mx-auto">
                <div className="text-6xl mb-4">✅</div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Formulaire de création</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Utilisez le formulaire ci-dessus pour créer de nouvelles tâches. 
                  Pour voir toutes les tâches, utilisez le bouton "Voir les tâches assignées".
                </p>
              </div>
            </div>
          </div>
        )

      case 'categories':
        return (
          <div className="space-y-8">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">📂 Gestion des Catégories</h2>
              <p className="text-gray-600 dark:text-gray-400">Organisez vos tâches par catégories</p>
            </div>
            
            {/* Interface de gestion des catégories uniquement */}
            <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm rounded-3xl p-6 border border-white/20 dark:border-gray-700/20 shadow-xl">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Gérer les catégories</h3>
              <div className="space-y-4">
                {/* Liste des catégories (lecture seule) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {categories.map((category) => (
                    <div key={category} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
                      <span className="font-medium">📂 {category}</span>
                      <span className="text-gray-400 text-sm">Fixe</span>
                    </div>
                  ))}
                </div>
                
                {/* Message informatif */}
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-200 dark:border-blue-700">
                  <div className="flex items-center gap-3">
                    <span className="text-blue-600 dark:text-blue-400">ℹ️</span>
                    <div>
                      <h4 className="font-medium text-blue-800 dark:text-blue-300">Catégories fixes</h4>
                      <p className="text-sm text-blue-600 dark:text-blue-400">
                        Les catégories sont maintenant gérées côté frontend et ne peuvent pas être modifiées.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Statistiques des catégories */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {categories.map(category => {
                const categoryTasks = allTodos.filter(t => t.categorie === category)
                const completedTasks = categoryTasks.filter(t => t.isDone).length
                return (
                  <div key={category} className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm rounded-3xl p-6 border border-white/20 dark:border-gray-700/20 shadow-xl">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white">📁 {category}</h3>
                      <span className="bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 px-3 py-1 rounded-full text-sm font-semibold">
                        {categoryTasks.length}
                      </span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Total:</span>
                        <span className="font-semibold">{categoryTasks.length}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Terminées:</span>
                        <span className="font-semibold text-green-600">{completedTasks}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>En cours:</span>
                        <span className="font-semibold text-orange-600">{categoryTasks.length - completedTasks}</span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )

      case 'members':
        return (
          <div className="space-y-8">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">👥 Gestion des Membres</h2>
              <p className="text-gray-600 dark:text-gray-400">Suivez les performances de votre équipe</p>
            </div>
            
            {/* Interface de gestion des membres uniquement */}
            <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm rounded-3xl p-6 border border-white/20 dark:border-gray-700/20 shadow-xl">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Gérer les membres</h3>
              <div className="space-y-4">
                {/* Liste des membres depuis l'API */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {members.map((member) => (
                    <div key={member} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
                      <span className="font-medium">👤 {member}</span>
                      <span className="text-gray-400 text-sm">API</span>
                    </div>
                  ))}
                </div>
                
                {/* Message informatif */}
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-200 dark:border-blue-700">
                  <div className="flex items-center gap-3">
                    <span className="text-blue-600 dark:text-blue-400">ℹ️</span>
                    <div>
                      <h4 className="font-medium text-blue-800 dark:text-blue-300">Membres gérés par l'API</h4>
                      <p className="text-sm text-blue-600 dark:text-blue-400">
                        Les membres sont maintenant récupérés depuis votre backend. Ajoutez-les via le formulaire de création de tâches.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Statistiques des membres */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {members.map(member => {
                const memberTasks = allTodos.filter(t => t.member === member)
                const completedTasks = memberTasks.filter(t => t.isDone).length
                const urgentTasks = memberTasks.filter(t => t.priority === 'Urgente' && !t.isDone).length
                return (
                  <div key={member} className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm rounded-3xl p-6 border border-white/20 dark:border-gray-700/20 shadow-xl">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white">👤 {member}</h3>
                      <span className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-3 py-1 rounded-full text-sm font-semibold">
                        {memberTasks.length}
                      </span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Total:</span>
                        <span className="font-semibold">{memberTasks.length}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Terminées:</span>
                        <span className="font-semibold text-green-600">{completedTasks}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>En cours:</span>
                        <span className="font-semibold text-orange-600">{memberTasks.length - completedTasks}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Urgentes:</span>
                        <span className="font-semibold text-red-600">{urgentTasks}</span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )

      case 'assignment':
        return <TaskAssignment apiService={apiService} members={members} categories={categories} />

      case 'urgent':
        const urgentTasks = allTodos.filter(t => t.priority === 'Urgente' && !t.isDone)
        return (
          <div className="space-y-8">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">🔥 Tâches Urgentes</h2>
              <p className="text-gray-600 dark:text-gray-400">{urgentTasks.length} tâches nécessitent une attention immédiate</p>
            </div>
            <TodoList
              todos={urgentTasks}
              apiService={apiService}
              groupBy="none"
              selectedTodos={selectedTodos}
              setSelectedTodos={setSelectedTodos}
              members={members}
              categories={categories}
            />
          </div>
        )

      // case 'dashboard':
      //   return (
      //     <div className="space-y-8">
      //       <div className="text-center mb-8">
      //         <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Tableau de Bord</h2>
      //         <p className="text-gray-600 dark:text-gray-400">Vue d'ensemble de votre productivité</p>
      //       </div>
            
      //       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      //         {/* Cartes statistiques */}
      //         {[
      //           { id: 'total', title: 'Tâches totales', value: taskStats.total, icon: '📋', color: 'from-blue-500 to-blue-600' },
      //           { id: 'completed', title: 'Terminées', value: taskStats.completed, icon: '✅', color: 'from-green-500 to-green-600' },
      //           { id: 'pending', title: 'En cours', value: taskStats.pending, icon: '⏳', color: 'from-orange-500 to-orange-600' },
      //           { id: 'urgent', title: 'Urgentes', value: taskStats.urgent, icon: '⚠️', color: 'from-red-500 to-red-600' },
      //         ].map(stat => (
      //           <div key={stat.id} className={`bg-gradient-to-r ${stat.color} rounded-2xl p-6 text-white shadow-lg`}>
      //             <div className="flex items-center justify-between">
      //               <div>
      //                 <p className="text-sm opacity-80">{stat.title}</p>
      //                 <p className="text-3xl font-bold">{stat.value}</p>
      //               </div>
      //               <span className="text-4xl">{stat.icon}</span>
      //             </div>
      //           </div>
      //         ))}
      //       </div>

      //       <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      //         {/* Graphique de progression */}
      //         <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
      //           <h3 className="text-xl font-bold mb-4">Progression des tâches</h3>
      //           <div className="h-64 flex items-center justify-center">
      //             <div className="text-center">
      //               <div className="relative w-40 h-40 mx-auto mb-4">
      //                 <svg className="w-full h-full" viewBox="0 0 100 100">
      //                   <circle
      //                     className="text-gray-200 dark:text-gray-700"
      //                     strokeWidth="10"
      //                     stroke="currentColor"
      //                     fill="transparent"
      //                     r="40"
      //                     cx="50"
      //                     cy="50"
      //                   />
      //                   <circle
      //                     className="text-blue-600 dark:text-blue-400"
      //                     strokeWidth="10"
      //                     stroke="currentColor"
      //                     fill="transparent"
      //                     r="40"
      //                     cx="50"
      //                     cy="50"
      //                     strokeDasharray={`${(taskStats.completed / Math.max(taskStats.total, 1)) * 251.2} 251.2`}
      //                     strokeLinecap="round"
      //                     transform="rotate(-90 50 50)"
      //                   />
      //                 </svg>
      //                 <div className="absolute inset-0 flex items-center justify-center">
      //                   <span className="text-2xl font-bold">
      //                     {taskStats.total > 0 ? Math.round((taskStats.completed / taskStats.total) * 100) : 0}%
      //                   </span>
      //                 </div>
      //               </div>
      //               <p className="text-gray-600 dark:text-gray-400">Taux de complétion</p>
      //             </div>
      //           </div>
      //         </div>

      //         {/* Performance globale */}
      //         <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
      //           <h3 className="text-xl font-bold mb-4">Performance globale</h3>
      //           <div className="space-y-4">
      //             <div className="text-center">
      //               <div className="text-4xl font-bold text-blue-600 dark:text-blue-400">
      //                 {taskStats.total > 0 ? Math.round((taskStats.completed / taskStats.total) * 100) : 0}%
      //               </div>
      //               <p className="text-gray-600 dark:text-gray-400">Taux de complétion global</p>
      //             </div>
      //             <div className="grid grid-cols-2 gap-4 text-center">
      //               <div>
      //                 <div className="text-2xl font-bold text-green-600">{taskStats.completed}</div>
      //                 <div className="text-sm text-gray-600 dark:text-gray-400">Terminées</div>
      //               </div>
      //               <div>
      //                 <div className="text-2xl font-bold text-orange-600">{taskStats.pending}</div>
      //                 <div className="text-sm text-gray-600 dark:text-gray-400">En cours</div>
      //               </div>
      //             </div>
      //           </div>
      //         </div>

      //         {/* Activité récente */}
      //         <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
      //           <h3 className="text-xl font-bold mb-4">Activité récente</h3>
      //           <div className="space-y-3">
      //             {allTodos.slice(0, 3).map(task => (
      //               <div key={task.id} className="flex items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
      //                 <div className="flex-1">
      //                   <div className="font-medium text-sm text-gray-900 dark:text-white truncate">{task.title}</div>
      //                   <div className="text-xs text-gray-500 dark:text-gray-400">👤 {task.member}</div>
      //                 </div>
      //               </div>
      //             ))}
      //           </div>
      //         </div>
      //       </div>
      //     </div>
      //   )
      
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header member={member} onLogout={() => {}} />
      
      {/* Sidebar */}
      <Sidebar 
        activeView={activeView}
        setActiveView={setActiveView}
        taskStats={taskStats}
        members={members}
        categories={categories}
        onCollapseChange={setSidebarCollapsed}
      />
      
      {/* Contenu principal */}
      <div className={`${sidebarCollapsed ? 'lg:ml-20' : 'lg:ml-80'} pb-20 lg:pb-0 transition-all duration-300`}>
        <div className="container mx-auto px-6 py-8">
          {renderContent()}
        </div>
      </div>
    </div>
  )
}
