import React, { Dispatch, SetStateAction } from 'react'
import type { Todo, Priority } from '../pages/Home'
import TodoItem from './TodoItem'

interface Props {
  todos: Todo[];
  apiService: {
    updateTask: (taskId: number, updates: Partial<Omit<Todo, 'id' | 'createdAt'>>) => Promise<boolean>;
    deleteTask: (taskId: number) => Promise<boolean>;
    deleteTasks: (taskIds: number[]) => Promise<number>;
    toggleTaskStatus: (taskId: number) => Promise<boolean>;
  };
  groupBy?: string;
  selectedTodos: number[];
  setSelectedTodos: React.Dispatch<React.SetStateAction<number[]>>;
  members: string[];
  categories: string[];
}

export default function TodoList({ todos, apiService, groupBy = 'none', selectedTodos, setSelectedTodos, members, categories }: Props) {
  const toggleDone = async (id: number) => {
    await apiService.toggleTaskStatus(id)
  }

  const deleteTodo = async (id: number) => {
    await apiService.deleteTask(id)
  }

  const editTodo = async (id: number, newTitle: string, newPriority: Priority, newMember: string, newCategorie: string) => {
    await apiService.updateTask(id, {
      title: newTitle,
      priority: newPriority,
      member: newMember,
      categorie: newCategorie
    })
  }

  const finishSelection = async () => {
    for (const todoId of selectedTodos) {
      await apiService.updateTask(todoId, { isDone: true })
    }
    setSelectedTodos([])
  }

  const deleteSelection = async () => {
    await apiService.deleteTasks(selectedTodos)
    setSelectedTodos([])
  }

  const groupTasks = () => {
    if (groupBy === 'none') {
      return { 'Toutes les tâches': todos }
    }
    if (groupBy === 'status') {
      return { '🕒 En cours': todos.filter((t) => !t.isDone), '✅ Terminées': todos.filter((t) => t.isDone) }
    }
    if (groupBy === 'priority') {
      return { '🔥 Urgentes': todos.filter((t) => t.priority === 'Urgente'), '⚖️ Moyennes': todos.filter((t) => t.priority === 'Moyenne'), '⬇️ Basses': todos.filter((t) => t.priority === 'Basse') }
    }
    if (groupBy === 'member') {
      const groups: Record<string, Todo[]> = {}
      todos.forEach((t) => { if (!groups[t.member]) groups[t.member] = []; groups[t.member].push(t) })
      return groups
    }
    if (groupBy === 'categorie') {
      const groups: Record<string, Todo[]> = {}
      todos.forEach((t) => { if (!groups[t.categorie]) groups[t.categorie] = []; groups[t.categorie].push(t) })
      return groups
    }
    return { 'Toutes les tâches': todos }
  }

  const groupedTodos = groupTasks()

  return (
    <div className="space-y-6">
      {/* Actions groupées avec design moderne */}
      {selectedTodos.length > 0 && (
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 backdrop-blur-sm rounded-2xl p-6 border border-blue-200/50 dark:border-blue-700/50 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <span className="text-white font-bold">{selectedTodos.length}</span>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  {selectedTodos.length} tâche{selectedTodos.length > 1 ? 's' : ''} sélectionnée{selectedTodos.length > 1 ? 's' : ''}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Choisissez une action à appliquer
                </p>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <button 
              onClick={finishSelection} 
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
            >
              <span>✅</span>
              <span>Marquer terminées</span>
            </button>
            <button 
              onClick={deleteSelection} 
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
            >
              <span>🗑️</span>
              <span>Supprimer</span>
            </button>
            <button 
              onClick={() => setSelectedTodos([])} 
              className="flex items-center gap-2 px-6 py-3 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-xl transition-all duration-200 transform hover:scale-105"
            >
              <span>❌</span>
              <span>Annuler</span>
            </button>
          </div>
        </div>
      )}

      {/* Liste des tâches groupées */}
      {Object.entries(groupedTodos).map(([groupName, groupTodos]) => (
        <div key={groupName} className="space-y-4">
          {groupBy !== 'none' && (
            <div className="flex items-center gap-3 mb-6">
              <div className="h-px bg-gradient-to-r from-transparent via-gray-300 dark:via-gray-600 to-transparent flex-1"></div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white px-4 py-2 bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm rounded-full border border-gray-200/50 dark:border-gray-700/50 shadow-lg">
                {groupName}
              </h2>
              <div className="h-px bg-gradient-to-r from-transparent via-gray-300 dark:via-gray-600 to-transparent flex-1"></div>
            </div>
          )}
          
          <div className="grid gap-4">
            {groupTodos.length === 0 ? (
              <div className="text-center py-12 bg-white/40 dark:bg-gray-800/40 backdrop-blur-sm rounded-2xl border border-gray-200/50 dark:border-gray-700/50">
                <div className="text-6xl mb-4">📝</div>
                <p className="text-gray-500 dark:text-gray-400 text-lg">
                  Aucune tâche dans cette catégorie
                </p>
              </div>
            ) : (
              groupTodos.map((todo) => (
                <TodoItem 
                  key={todo.id} 
                  todo={todo} 
                  toggleDone={toggleDone} 
                  deleteTodo={deleteTodo} 
                  editTodo={editTodo} 
                  selectedTodos={selectedTodos} 
                  setSelectedTodos={setSelectedTodos} 
                  members={members} 
                  categories={categories} 
                />
              ))
            )}
          </div>
        </div>
      ))}
      
      {todos.length === 0 && (
        <div className="text-center py-16 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 backdrop-blur-sm rounded-3xl border border-blue-200/50 dark:border-blue-700/50 shadow-xl">
          <div className="text-8xl mb-6">🎯</div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Aucune tâche pour le moment
          </h3>
          <p className="text-gray-600 dark:text-gray-400 text-lg max-w-md mx-auto">
            Commencez par créer votre première tâche en utilisant le formulaire ci-dessus
          </p>
        </div>
      )}
    </div>
  )
}
