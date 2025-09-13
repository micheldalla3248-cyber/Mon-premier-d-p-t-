import React, { useState, Dispatch, SetStateAction } from 'react'
import type { Todo, Priority } from '../pages/Home'
import Card from './ui/Card'
import Button from './ui/Button'
import Badge from './ui/Badge'

interface Props {
  todo: Todo;
  toggleDone: (id: number) => void;
  deleteTodo: (id: number) => void;
  editTodo: (id: number, newTitle: string, newPriority: Priority, newMember: string, newCategorie: string) => void;
  selectedTodos: number[];
  setSelectedTodos: Dispatch<SetStateAction<number[]>>;
  members: string[];
  categories: string[];
}

export default function TodoItem({ todo, toggleDone, deleteTodo, editTodo, selectedTodos, setSelectedTodos, members, categories }: Props) {
  const [isEditing, setIsEditing] = useState(false)
  const [newTitle, setNewTitle] = useState(todo.title)
  const [newPriority, setNewPriority] = useState<Priority>(todo.priority)
  const [newMember, setNewMember] = useState(todo.member)
  const [newCategorie, setNewCategorie] = useState(todo.categorie)

  const handleEdit = () => {
    if (isEditing && newTitle.trim()) {
      editTodo(todo.id, newTitle, newPriority, newMember, newCategorie)
    }
    setIsEditing(!isEditing)
  }

  const handleSelect = () => {
    if (selectedTodos.includes(todo.id)) setSelectedTodos(selectedTodos.filter((id) => id !== todo.id))
    else setSelectedTodos([...selectedTodos, todo.id])
  }

  const getPriorityColor = (priority: Priority) => {
    switch (priority) {
      case 'Urgente': return 'from-red-500 to-red-600'
      case 'Moyenne': return 'from-yellow-500 to-orange-500'
      case 'Basse': return 'from-green-500 to-green-600'
      default: return 'from-gray-500 to-gray-600'
    }
  }

  const getPriorityIcon = (priority: Priority) => {
    switch (priority) {
      case 'Urgente': return '🔥'
      case 'Moyenne': return '⚡'
      case 'Basse': return '📝'
      default: return '📋'
    }
  }

  return (
    <div className={`group relative bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm rounded-2xl border border-white/20 dark:border-gray-700/20 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] ${todo.isDone ? 'opacity-75' : ''}`}>
      {/* Indicateur de priorité */}
      <div className={`absolute top-0 left-0 w-1 h-full bg-gradient-to-b ${getPriorityColor(todo.priority)} rounded-l-2xl`}></div>
      
      <div className="p-6">
        <div className="flex items-start gap-4">
          {/* Checkbox de sélection */}
          <div className="flex flex-col gap-3 pt-1">
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={selectedTodos.includes(todo.id)} 
                onChange={handleSelect} 
                className="sr-only peer"
              />
              <div className="w-5 h-5 bg-gray-200 dark:bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded border-2 border-gray-300 dark:border-gray-600 peer-checked:bg-blue-600 peer-checked:border-blue-600 transition-all duration-200">
                <svg className="w-3 h-3 text-white absolute top-0.5 left-0.5 hidden peer-checked:block" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"></path>
                </svg>
              </div>
            </label>

            {/* Checkbox de completion */}
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={todo.isDone} 
                onChange={() => toggleDone(todo.id)} 
                className="sr-only peer"
              />
              <div className="w-6 h-6 bg-gray-200 dark:bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 dark:peer-focus:ring-green-800 rounded-full border-2 border-gray-300 dark:border-gray-600 peer-checked:bg-green-600 peer-checked:border-green-600 transition-all duration-200">
                <svg className="w-4 h-4 text-white absolute top-0.5 left-0.5 hidden peer-checked:block" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"></path>
                </svg>
              </div>
            </label>
          </div>

          {/* Contenu principal */}
          <div className="flex-1 min-w-0">
            {isEditing ? (
              <div className="space-y-4">
                <input 
                  value={newTitle} 
                  onChange={(e) => setNewTitle(e.target.value)} 
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200" 
                  autoFocus 
                  placeholder="Titre de la tâche"
                />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <select 
                    value={newPriority} 
                    onChange={(e) => setNewPriority(e.target.value as Priority)} 
                    className="px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="Urgente">🔥 Urgente</option>
                    <option value="Moyenne">⚡ Moyenne</option>
                    <option value="Basse">📝 Basse</option>
                  </select>
                  <select 
                    value={newMember} 
                    onChange={(e) => setNewMember(e.target.value)} 
                    className="px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {(members || []).map((m) => <option key={m} value={m}>👤 {m}</option>)}
                  </select>
                  <select 
                    value={newCategorie} 
                    onChange={(e) => setNewCategorie(e.target.value)} 
                    className="px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {(categories || []).map((c) => <option key={c} value={c}>📂 {c}</option>)}
                  </select>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center gap-3 flex-wrap">
                  <h3 className={`text-lg font-semibold text-gray-900 dark:text-white ${todo.isDone ? 'line-through' : ''}`}>
                    {todo.title}
                  </h3>
                  <div className={`inline-flex items-center gap-2 px-3 py-1 bg-gradient-to-r ${getPriorityColor(todo.priority)} text-white rounded-full text-sm font-medium shadow-lg`}>
                    <span>{getPriorityIcon(todo.priority)}</span>
                    <span>{todo.priority}</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-4 flex-wrap text-sm text-gray-600 dark:text-gray-400">
                  <div className="flex items-center gap-2 px-3 py-1 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                    <span>👤</span>
                    <span>{todo.member}</span>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                    <span>📂</span>
                    <span>{todo.categorie}</span>
                  </div>
                  {todo.deadline && (
                    <div className="flex items-center gap-2 px-3 py-1 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
                      <span>📅</span>
                      <span>{new Date(todo.deadline).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>
                
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  Créé le {new Date(todo.createdAt || todo.id).toLocaleDateString()} à {new Date(todo.createdAt || todo.id).toLocaleTimeString()}
                </div>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <button 
              onClick={handleEdit} 
              className={`p-2 rounded-xl transition-all duration-200 transform hover:scale-110 ${
                isEditing 
                  ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50' 
                  : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-200 dark:hover:bg-blue-900/50'
              }`}
              title={isEditing ? 'Sauvegarder' : 'Modifier'}
            >
              {isEditing ? '✅' : '✏️'}
            </button>
            <button 
              onClick={() => toggleDone(todo.id)} 
              className={`p-2 rounded-xl transition-all duration-200 transform hover:scale-110 ${
                todo.isDone 
                  ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 hover:bg-orange-200 dark:hover:bg-orange-900/50' 
                  : 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50'
              }`}
              title={todo.isDone ? 'Reprendre la tâche' : 'Marquer comme terminée'}
            >
              {todo.isDone ? '🔄' : '✅'}
            </button>
            <button 
              onClick={() => deleteTodo(todo.id)} 
              className="p-2 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-xl hover:bg-red-200 dark:hover:bg-red-900/50 transition-all duration-200 transform hover:scale-110"
              title="Supprimer définitivement"
            >
              🗑️
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
