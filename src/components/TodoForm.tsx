import React, { useState } from 'react'
import { Todo, Priority } from '../pages/Home'
import Card from './ui/Card'
import Button from './ui/Button'
import Input from './ui/Input'
import Select from './ui/Select'

interface Props {
  apiService: {
    createTask: (taskData: {
      title: string
      priority: Priority
      member: string
      categorie: string
      deadline?: string
    }) => Promise<boolean>;
    addMember: (name: string) => Promise<boolean>;
  };
  members: string[];
  categories: string[];
}

export default function TodoForm({ apiService, members, categories }: Props) {
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState<Priority>('Moyenne')
  const [member, setMember] = useState((Array.isArray(members) && members.length > 0) ? members[0] : '')
  const [categorie, setCategorie] = useState((Array.isArray(categories) && categories.length > 0) ? categories[0] : '')
  const [deadline, setDeadline] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    
    try {
      // Ajouter le membre s'il n'existe pas
      if (member && !members.includes(member)) {
        await apiService.addMember(member)
      }

      // Créer la tâche via l'API
      const success = await apiService.createTask({
        title,
        priority,
        member,
        categorie,
        deadline: deadline || undefined
      })

      if (success) {
        // Réinitialiser le formulaire
        setTitle('')
        setMember(members[0] || '')
        setCategorie(categories[0] || '')
        setDeadline('')
        setPriority('Moyenne')
      }
    } catch (error) {
      console.error('Erreur lors de la création de la tâche:', error)
    }
  }

  const priorityOptions = [
    { value: 'Urgente', label: '🔥 Urgente' },
    { value: 'Moyenne', label: '⚡ Moyenne' },
    { value: 'Basse', label: '📝 Basse' }
  ]

  const memberOptions = (members || []).map(m => ({ value: m, label: `👤 ${m}` }))
  const categoryOptions = (categories || []).map(c => ({ value: c, label: `📂 ${c}` }))

  return (
    <Card className="mb-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold">+</span>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Créer une nouvelle tâche
          </h2>
        </div>
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent('showAssignedTasks'))}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl text-sm"
        >
          <span>👁️</span>
          <span>Voir les tâches assignées</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="lg:col-span-2">
            <Input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Décrivez votre tâche..."
              label="Titre de la tâche"
              icon={<span>📝</span>}
              required
            />
          </div>

          <Select
            value={priority}
            onChange={(e) => setPriority(e.target.value as Priority)}
            options={priorityOptions}
            label="Priorité"
            placeholder="Sélectionner une priorité"
          />

          <Select
            value={member}
            onChange={(e) => setMember(e.target.value)}
            options={memberOptions}
            label="Assigné à"
            placeholder="Choisir un membre"
          />

          <Select
            value={categorie}
            onChange={(e) => setCategorie(e.target.value)}
            options={categoryOptions}
            label="Catégorie"
            placeholder="Sélectionner une catégorie"
          />

          <Input
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            label="Date limite (optionnel)"
            icon={<span>📅</span>}
          />
        </div>

        <div className="flex justify-end pt-4">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            icon={<span>✨</span>}
            disabled={!title.trim()}
          >
            Créer la tâche
          </Button>
        </div>
      </form>
    </Card>
  )
}
