import React, { useState } from 'react'
import { Todo, Priority } from '../pages/Home'

interface Props {
  apiService: {
    tasks: Todo[]
    updateTask: (taskId: number, updates: Partial<Omit<Todo, 'id' | 'createdAt'>>) => Promise<boolean>
    getTasksByMember: (memberName: string) => Todo[]
    getTasksByCategory: (categoryName: string) => Todo[]
  }
  members: string[]
  categories: string[]
}

export default function TaskAssignment({ apiService, members, categories }: Props) {
  const [selectedTask, setSelectedTask] = useState<number | null>(null)
  const [selectedMember, setSelectedMember] = useState<string>('')
  const [selectedCategory, setSelectedCategory] = useState<string>('')
  const [selectedPriority, setSelectedPriority] = useState<Priority>('Moyenne')
  const [newDeadline, setNewDeadline] = useState<string>('')
  const [filterMember, setFilterMember] = useState<string>('Tous')
  const [filterCategory, setFilterCategory] = useState<string>('Tous')

  const handleAssignToMember = async () => {
    if (selectedTask && selectedMember) {
      const success = await apiService.updateTask(selectedTask, { member: selectedMember })
      if (success) {
        setSelectedTask(null)
        setSelectedMember('')
      }
    }
  }

  const handleChangeCategory = async () => {
    if (selectedTask && selectedCategory) {
      const success = await apiService.updateTask(selectedTask, { categorie: selectedCategory })
      if (success) {
        setSelectedTask(null)
        setSelectedCategory('')
      }
    }
  }

  const handleChangePriority = async () => {
    if (selectedTask) {
      const success = await apiService.updateTask(selectedTask, { priority: selectedPriority })
      if (success) {
        setSelectedTask(null)
      }
    }
  }

  const handleSetDeadline = async () => {
    if (selectedTask && newDeadline) {
      const success = await apiService.updateTask(selectedTask, { deadline: newDeadline })
      if (success) {
        setSelectedTask(null)
        setNewDeadline('')
      }
    }
  }

  // Filtrer les tâches selon les critères sélectionnés
  const filteredTasks = apiService.tasks.filter(task => {
    const memberMatch = filterMember === 'Tous' || task.member === filterMember
    const categoryMatch = filterCategory === 'Tous' || task.categorie === filterCategory
    return memberMatch && categoryMatch && !task.isDone
  })

  const selectedTaskData = selectedTask ? apiService.tasks.find(t => t.id === selectedTask) : null

  return (
    <div className="space-y-8">
      {/* En-tête avec design moderne */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl mb-4 shadow-lg">
          <span className="text-2xl text-white">🎯</span>
        </div>
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Gestion des Tâches
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Assignez, modifiez et organisez vos tâches efficacement
        </p>
      </div>

      {/* Filtres modernes */}
      <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm rounded-3xl p-6 border border-white/20 dark:border-gray-700/20 shadow-xl">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <span>🔍</span>
          <span>Filtres</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              Filtrer par membre
            </label>
            <select
              value={filterMember}
              onChange={(e) => setFilterMember(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-2xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
            >
              <option value="Tous">👥 Tous les membres</option>
              {members.map(member => (
                <option key={member} value={member}>👤 {member}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              Filtrer par catégorie
            </label>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-2xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
            >
              <option value="Tous">📂 Toutes les catégories</option>
              {categories.map(category => (
                <option key={category} value={category}>📁 {category}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Liste des tâches */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3">Tâches en cours ({filteredTasks.length})</h3>
        <div className="max-h-64 overflow-y-auto border rounded-lg">
          {filteredTasks.length === 0 ? (
            <p className="p-4 text-gray-500 text-center">Aucune tâche trouvée</p>
          ) : (
            filteredTasks.map(task => (
              <div
                key={task.id}
                onClick={() => setSelectedTask(task.id)}
                className={`p-3 border-b cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 ${
                  selectedTask === task.id ? 'bg-blue-50 dark:bg-blue-900' : ''
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-medium">{task.title}</h4>
                    <div className="flex gap-2 mt-1 text-sm text-gray-600 dark:text-gray-300">
                      <span className="px-2 py-1 bg-gray-200 dark:bg-gray-600 rounded">
                        {task.priority}
                      </span>
                      <span>👤 {task.member}</span>
                      <span>📂 {task.categorie}</span>
                      {task.deadline && <span>⏰ {task.deadline}</span>}
                    </div>
                  </div>
                  {selectedTask === task.id && (
                    <span className="text-blue-600 dark:text-blue-400">✓ Sélectionnée</span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Actions d'assignation */}
      {selectedTaskData && (
        <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
          <h3 className="text-lg font-semibold mb-3">
            Actions pour : <span className="text-blue-600">{selectedTaskData.title}</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Assigner à un membre */}
            <div>
              <label className="block text-sm font-medium mb-2">Assigner à un membre :</label>
              <div className="flex gap-2">
                <select
                  value={selectedMember}
                  onChange={(e) => setSelectedMember(e.target.value)}
                  className="flex-1 px-3 py-2 border rounded-lg dark:bg-gray-600 dark:border-gray-500"
                >
                  <option value="">Choisir un membre...</option>
                  {members.filter(m => m !== selectedTaskData.member).map(member => (
                    <option key={member} value={member}>{member}</option>
                  ))}
                </select>
                <button
                  onClick={handleAssignToMember}
                  disabled={!selectedMember}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-700"
                >
                  Assigner
                </button>
              </div>
            </div>

            {/* Changer la catégorie */}
            <div>
              <label className="block text-sm font-medium mb-2">Changer la catégorie :</label>
              <div className="flex gap-2">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="flex-1 px-3 py-2 border rounded-lg dark:bg-gray-600 dark:border-gray-500"
                >
                  <option value="">Choisir une catégorie...</option>
                  {categories.filter(c => c !== selectedTaskData.categorie).map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
                <button
                  onClick={handleChangeCategory}
                  disabled={!selectedCategory}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-green-700"
                >
                  Changer
                </button>
              </div>
            </div>

            {/* Changer la priorité */}
            <div>
              <label className="block text-sm font-medium mb-2">Changer la priorité :</label>
              <div className="flex gap-2">
                <select
                  value={selectedPriority}
                  onChange={(e) => setSelectedPriority(e.target.value as Priority)}
                  className="flex-1 px-3 py-2 border rounded-lg dark:bg-gray-600 dark:border-gray-500"
                >
                  <option value="Urgente">Urgente</option>
                  <option value="Moyenne">Moyenne</option>
                  <option value="Basse">Basse</option>
                </select>
                <button
                  onClick={handleChangePriority}
                  disabled={selectedPriority === selectedTaskData.priority}
                  className="px-4 py-2 bg-orange-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-orange-700"
                >
                  Modifier
                </button>
              </div>
            </div>

            {/* Définir une deadline */}
            <div>
              <label className="block text-sm font-medium mb-2">Définir une deadline :</label>
              <div className="flex gap-2">
                <input
                  type="date"
                  value={newDeadline}
                  onChange={(e) => setNewDeadline(e.target.value)}
                  className="flex-1 px-3 py-2 border rounded-lg dark:bg-gray-600 dark:border-gray-500"
                />
                <button
                  onClick={handleSetDeadline}
                  disabled={!newDeadline}
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-purple-700"
                >
                  Définir
                </button>
              </div>
            </div>
          </div>

          <button
            onClick={() => setSelectedTask(null)}
            className="mt-4 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
          >
            Annuler la sélection
          </button>
        </div>
      )}

      {/* Statistiques rapides */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-blue-50 dark:bg-blue-900 p-4 rounded-lg">
          <h4 className="font-semibold text-blue-800 dark:text-blue-200">Par Membre</h4>
          {members.map(member => {
            const memberTasks = apiService.getTasksByMember(member).filter(t => !t.isDone)
            return (
              <div key={member} className="flex justify-between text-sm mt-1">
                <span>{member}</span>
                <span className="font-medium">{memberTasks.length}</span>
              </div>
            )
          })}
        </div>

        <div className="bg-green-50 dark:bg-green-900 p-4 rounded-lg">
          <h4 className="font-semibold text-green-800 dark:text-green-200">Par Catégorie</h4>
          {categories.map(category => {
            const categoryTasks = apiService.getTasksByCategory(category).filter(t => !t.isDone)
            return (
              <div key={category} className="flex justify-between text-sm mt-1">
                <span>{category}</span>
                <span className="font-medium">{categoryTasks.length}</span>
              </div>
            )
          })}
        </div>

        <div className="bg-orange-50 dark:bg-orange-900 p-4 rounded-lg">
          <h4 className="font-semibold text-orange-800 dark:text-orange-200">Par Priorité</h4>
          {(['Urgente', 'Moyenne', 'Basse'] as Priority[]).map(priority => {
            const priorityTasks = apiService.tasks.filter(t => t.priority === priority && !t.isDone)
            return (
              <div key={priority} className="flex justify-between text-sm mt-1">
                <span>{priority}</span>
                <span className="font-medium">{priorityTasks.length}</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
