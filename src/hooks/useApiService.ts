import { useState, useEffect, useCallback } from 'react'
import { Todo, Priority } from '../pages/Home'
import apiService from '../services/apiService'

interface UseApiServiceReturn {
  // État
  tasks: Todo[]
  members: string[]
  categories: string[]
  loading: boolean
  error: string | null
  
  // Actions pour les tâches
  createTask: (taskData: {
    title: string
    priority: Priority
    member: string
    categorie: string
    deadline?: string
  }) => Promise<boolean>
  updateTask: (taskId: number, updates: Partial<Omit<Todo, 'id' | 'createdAt'>>) => Promise<boolean>
  deleteTask: (taskId: number) => Promise<boolean>
  deleteTasks: (taskIds: number[]) => Promise<number>
  toggleTaskStatus: (taskId: number) => Promise<boolean>
  
  // Actions pour les membres
  addMember: (name: string) => Promise<boolean>
  removeMember: (name: string) => Promise<boolean>
  
  // Actions pour les catégories
  addCategory: (name: string) => Promise<boolean>
  removeCategory: (name: string) => Promise<boolean>
  
  // Fonctions utilitaires
  getTasksByMember: (memberName: string) => Todo[]
  getTasksByCategory: (categoryName: string) => Todo[]
  refreshData: () => Promise<void>
  clearError: () => void
}

export const useApiService = (): UseApiServiceReturn => {
  const [tasks, setTasks] = useState<Todo[]>([])
  const [members, setMembers] = useState<string[]>([])
  const [categories] = useState<string[]>(['Travail', 'Personnel', 'Urgent', 'Projet']) // Liste fixe côté frontend
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Fonction pour charger toutes les données avec gestion des erreurs et fallback
  const loadData = useCallback(async () => {
    setLoading(true)
    setError(null)
    
    try {
      console.log('Chargement des données depuis le backend...')
      
      // Récupérer les tâches et les membres en parallèle
      const [tasksResponse, membersResponse] = await Promise.allSettled([
        apiService.getTasks(),
        apiService.getMembers()
      ])

      // Traitement de la réponse des tâches
      if (tasksResponse.status === 'fulfilled' && tasksResponse.value.success && tasksResponse.value.data) {
        console.log('Tâches chargées depuis le backend:', tasksResponse.value.data.length)
        setTasks(tasksResponse.value.data)
      } else {
        const errorMessage = tasksResponse.status === 'rejected' 
          ? `Erreur lors du chargement des tâches: ${tasksResponse.reason?.message || 'Erreur inconnue'}`
          : tasksResponse.value?.error || 'Erreur inconnue lors du chargement des tâches'
        
        console.warn(errorMessage)
        
        // Fallback vers localStorage pour les tâches
        const localTasks = JSON.parse(localStorage.getItem('todos') || '[]')
        console.warn('Utilisation de localStorage pour les tâches')
        setTasks(localTasks)
      }

      // Traitement de la réponse des membres
      if (membersResponse.status === 'fulfilled' && membersResponse.value.success && membersResponse.value.data) {
        console.log('Membres chargés depuis le backend:', membersResponse.value.data)
        setMembers(membersResponse.value.data)
      } else {
        const errorMessage = membersResponse.status === 'rejected'
          ? `Erreur lors du chargement des membres: ${membersResponse.reason?.message || 'Erreur inconnue'}`
          : membersResponse.value?.error || 'Erreur inconnue lors du chargement des membres'
        
        console.warn(errorMessage)
        
        // Fallback vers localStorage pour les membres
        const localMembers = JSON.parse(localStorage.getItem('members') || '[]')
        if (localMembers.length === 0) {
          // Valeurs par défaut si le localStorage est vide
          localMembers.push('Michel', 'Sarah', 'David', 'Awa', 'Inconnu')
        }
        console.warn('Utilisation de localStorage pour les membres')
        setMembers(localMembers)
      }
    } catch (error) {
      const errorMessage = error instanceof Error 
        ? `Erreur lors du chargement des données: ${error.message}`
        : 'Une erreur inconnue est survenue'
      
      console.error(errorMessage, error)
      setError('Impossible de charger les données. Vérifiez votre connexion.')
      
      // Fallback complet vers localStorage
      const localTasks = JSON.parse(localStorage.getItem('todos') || '[]')
      let localMembers = JSON.parse(localStorage.getItem('members') || '[]')
      
      // Valeurs par défaut si le localStorage est vide
      if (localMembers.length === 0) {
        localMembers = ['Michel', 'Sarah', 'David', 'Awa', 'Inconnu']
        localStorage.setItem('members', JSON.stringify(localMembers))
      }
      
      setTasks(localTasks)
      setMembers(localMembers)
    } finally {
      setLoading(false)
    }
  }, [setTasks, setMembers, setError, setLoading]) // Dépendances: setters uniquement

  // Charger les données au montage du composant
  useEffect(() => {
    loadData()
  }, [loadData]) // Dépendance: loadData

  // Actions pour les tâches
  const createTask = useCallback(async (taskData: {
    title: string
    priority: Priority
    member: string
    categorie: string
    deadline?: string
  }): Promise<boolean> => {
    setLoading(true)
    setError(null)
    
    try {
      console.log('Création d\'une nouvelle tâche:', { 
        ...taskData, 
        deadline: taskData.deadline || 'Non spécifiée' 
      })
      
      // 1. Tenter de créer la tâche via l'API
      const response = await apiService.createTask({
        ...taskData,
        // S'assurer que les champs obligatoires sont présents
        title: taskData.title.trim(),
        member: taskData.member || 'Inconnu',
        categorie: taskData.categorie || 'Personnel',
        priority: taskData.priority || 'Moyenne'
      })
      
      if (response.success && response.data) {
        console.log('Tâche créée avec succès:', response.data)
        
        // 2. Mettre à jour l'état local avec la nouvelle tâche
        setTasks(prev => {
          const newTasks = [...prev, response.data!]
          // Mettre à jour le localStorage comme fallback
          localStorage.setItem('todos', JSON.stringify(newTasks))
          return newTasks
        })
        
        return true
      } else {
        // 3. Gérer l'erreur de l'API
        const errorMessage = response.error || 'Erreur lors de la création de la tâche'
        console.error('Erreur API:', errorMessage)
        
        // 4. Fallback: sauvegarder en local si l'API échoue
        console.warn('Échec de l\'API, utilisation du stockage local comme fallback')
        
        const newTask: Todo = {
          id: Math.floor(Date.now() / 1000), // Utilisation d'un timestamp en secondes comme ID numérique
          title: taskData.title.trim(),
          priority: taskData.priority || 'Moyenne',
          isDone: false,
          member: taskData.member || 'Inconnu',
          categorie: taskData.categorie || 'Personnel',
          deadline: taskData.deadline, // La propriété est optionnelle dans l'interface Todo
          createdAt: Date.now() // Ajout du timestamp de création
        }
        
        setTasks(prev => {
          const newTasks = [...prev, newTask]
          localStorage.setItem('todos', JSON.stringify(newTasks))
          return newTasks
        })
        
        return true // On retourne true car la tâche a été créée en local
      }
    } catch (error) {
      // 5. Gérer les erreurs inattendues
      const errorMessage = error instanceof Error 
        ? `Erreur lors de la création de la tâche: ${error.message}`
        : 'Une erreur inconnue est survenue lors de la création de la tâche'
      
      console.error('Erreur inattendue:', error)
      setError(errorMessage)
      return false
    } finally {
      setLoading(false)
    }
  }, [tasks, setTasks, setError, setLoading]) // Dépendances: état et setters utilisés

  const updateTask = useCallback(async (taskId: number, updates: Partial<Omit<Todo, 'id' | 'createdAt'>>): Promise<boolean> => {
    setLoading(true)
    setError(null)
    
    try {
      console.log(`Mise à jour de la tâche #${taskId} avec:`, updates)
      
      // 1. Vérifier que la tâche existe
      const existingTask = tasks.find(task => task.id === taskId)
      if (!existingTask) {
        throw new Error('Tâche introuvable')
      }
      
      // 2. Préparer les données de mise à jour
      const updateData = {
        ...updates,
        // S'assurer que les champs obligatoires sont présents
        title: updates.title?.trim() || existingTask.title,
        member: updates.member || existingTask.member,
        categorie: updates.categorie || existingTask.categorie,
        priority: updates.priority || existingTask.priority
      }
      
      // 3. Tenter de mettre à jour la tâche via l'API
      const response = await apiService.updateTask(taskId, updateData)
      
      if (response.success && response.data) {
        console.log('Tâche mise à jour avec succès:', response.data)
        
        // 4. Mettre à jour l'état local avec la tâche mise à jour
        setTasks(prev => {
          const updatedTasks = prev.map(task => 
            task.id === taskId ? { ...task, ...updateData } : task
          )
          // Mettre à jour le localStorage comme fallback
          localStorage.setItem('todos', JSON.stringify(updatedTasks))
          return updatedTasks
        })
        
        return true
      } else {
        // 5. Gérer l'erreur de l'API
        const errorMessage = response.error || 'Erreur lors de la mise à jour de la tâche'
        console.error('Erreur API:', errorMessage)
        
        // 6. Fallback: mettre à jour en local si l'API échoue
        console.warn('Échec de l\'API, mise à jour locale de la tâche')
        
        setTasks(prev => {
          const updatedTasks = prev.map(task => 
            task.id === taskId ? { ...task, ...updateData } : task
          )
          localStorage.setItem('todos', JSON.stringify(updatedTasks))
          return updatedTasks
        })
        
        return true // On retourne true car la tâche a été mise à jour en local
      }
    } catch (error) {
      // 5. Gérer les erreurs inattendues
      const errorMessage = error instanceof Error 
        ? `Erreur lors de la mise à jour de la tâche: ${error.message}`
        : 'Une erreur inconnue est survenue lors de la mise à jour de la tâche'
      
      console.error('Erreur inattendue:', error)
      setError(errorMessage)
      return false
    } finally {
      setLoading(false)
    }
  }, [tasks, setTasks, setError, setLoading]) // Dépendances: état et setters utilisés

  const deleteTask = useCallback(async (taskId: number): Promise<boolean> => {
    setLoading(true)
    setError(null)
    
    try {
      console.log(`Suppression de la tâche #${taskId}`)
      
      // 1. Tenter de supprimer la tâche via l'API
      const response = await apiService.deleteTask(taskId)
      
      if (response.success) {
        console.log(`Tâche #${taskId} supprimée avec succès`)
        
        // 2. Mettre à jour l'état local en supprimant la tâche
        setTasks(prev => {
          const updatedTasks = prev.filter(task => task.id !== taskId)
          // Mettre à jour le localStorage comme fallback
          localStorage.setItem('todos', JSON.stringify(updatedTasks))
          return updatedTasks
        })
        
        return true
      } else {
        // 3. Gérer l'erreur de l'API
        const errorMessage = response.error || 'Erreur lors de la suppression de la tâche'
        console.error('Erreur API:', errorMessage)
        
        // 4. Fallback: supprimer en local si l'API échoue
        console.warn('Échec de l\'API, suppression locale de la tâche')
        
        setTasks(prev => {
          const updatedTasks = prev.filter(task => task.id !== taskId)
          localStorage.setItem('todos', JSON.stringify(updatedTasks))
          return updatedTasks
        })
        
        return true // On retourne true car la tâche a été supprimée en local
      }
    } catch (error) {
      // 5. Gérer les erreurs inattendues
      const errorMessage = error instanceof Error 
        ? `Erreur lors de la suppression: ${error.message}`
        : 'Une erreur inconnue est survenue lors de la suppression de la tâche'
      
      console.error('Erreur inattendue:', error)
      setError(errorMessage)
      return false
    } finally {
      setLoading(false)
    }
  }, [tasks, setTasks, setError, setLoading]) // Dépendances: état et setters utilisés

  const deleteTasks = useCallback(async (taskIds: number[]): Promise<number> => {
    setLoading(true)
    setError(null)
    
    try {
      console.log(`Suppression de ${taskIds.length} tâches:`, taskIds)
      
      // 1. Tenter de supprimer les tâches via l'API
      const response = await apiService.deleteTasks(taskIds)
      
      if (response.success) {
        console.log(`${taskIds.length} tâches supprimées avec succès`)
        
        // 2. Mettre à jour l'état local en supprimant les tâches
        setTasks(prev => {
          const updatedTasks = prev.filter(task => !taskIds.includes(task.id))
          // Mettre à jour le localStorage comme fallback
          localStorage.setItem('todos', JSON.stringify(updatedTasks))
          return updatedTasks
        })
        
        return taskIds.length
      } else {
        // 3. Gérer l'erreur de l'API
        const errorMessage = response.error || 'Erreur lors de la suppression des tâches'
        console.error('Erreur API:', errorMessage)
        
        // 4. Fallback: supprimer en local si l'API échoue
        console.warn('Échec de l\'API, suppression locale des tâches')
        
        setTasks(prev => {
          const updatedTasks = prev.filter(task => !taskIds.includes(task.id))
          localStorage.setItem('todos', JSON.stringify(updatedTasks))
          return updatedTasks
        })
        
        return taskIds.length // On retourne le nombre de tâches supprimées en local
      }
    } catch (error) {
      // 5. Gérer les erreurs inattendues
      const errorMessage = error instanceof Error 
        ? `Erreur lors de la suppression des tâches: ${error.message}`
        : 'Une erreur inconnue est survenue lors de la suppression des tâches'
      
      console.error('Erreur inattendue lors de la suppression des tâches:', error)
      setError(errorMessage)
      return 0
    } finally {
      setLoading(false)
    }
  }, [tasks, setTasks, setError, setLoading]) // Dépendances: état et setters utilisés

  const toggleTaskStatus = useCallback(async (taskId: number): Promise<boolean> => {
    setLoading(true)
    setError(null)
    
    try {
      console.log(`Basculement du statut de la tâche #${taskId}`)
      
      // 1. Trouver la tâche actuelle pour obtenir son état actuel
      const currentTask = tasks.find(task => task.id === taskId)
      if (!currentTask) {
        throw new Error('Tâche introuvable')
      }
      
      // 2. Tenter de basculer le statut via l'API
      const response = await apiService.toggleTaskStatus(taskId)
      
      if (response.success && response.data) {
        console.log('Statut de la tâche mis à jour avec succès:', response.data)
        
        // 3. Mettre à jour l'état local avec la tâche mise à jour
        setTasks(prev => {
          const updatedTasks = prev.map(task => 
            task.id === taskId ? { ...task, isDone: !task.isDone } : task
          )
          // Mettre à jour le localStorage comme fallback
          localStorage.setItem('todos', JSON.stringify(updatedTasks))
          return updatedTasks
        })
        
        return true
      } else {
        // 4. Gérer l'erreur de l'API
        const errorMessage = response.error || 'Erreur lors du changement de statut de la tâche'
        console.error('Erreur API:', errorMessage)
        
        // 5. Fallback: basculer le statut en local si l'API échoue
        console.warn('Échec de l\'API, basculement local du statut')
        
        setTasks(prev => {
          const updatedTasks = prev.map(task => 
            task.id === taskId ? { ...task, isDone: !task.isDone } : task
          )
          localStorage.setItem('todos', JSON.stringify(updatedTasks))
          return updatedTasks
        })
        
        return true // On retourne true car le statut a été basculé en local
      }
    } catch (error) {
      // 6. Gérer les erreurs inattendues
      const errorMessage = error instanceof Error 
        ? `Erreur lors du changement de statut: ${error.message}`
        : 'Une erreur inconnue est survenue lors du changement de statut'
      
      console.error('Erreur inattendue:', error)
      setError(errorMessage)
      return false
    } finally {
      setLoading(false)
    }
  }, [tasks, setTasks, setError, setLoading]) // Dépendances: état et setters utilisés

  // Actions pour les membres
  const addMember = useCallback(async (name: string): Promise<boolean> => {
    setLoading(true)
    setError(null)
    
    try {
      console.log(`Ajout d'un nouveau membre: ${name}`)
      
      // 1. Vérifier que le nom n'est pas vide
      const memberName = name.trim()
      if (!memberName) {
        throw new Error('Le nom du membre ne peut pas être vide')
      }
      
      // 2. Vérifier que le membre n'existe pas déjà
      if (members.includes(memberName)) {
        throw new Error('Ce membre existe déjà')
      }
      
      // 3. Tenter d'ajouter le membre via l'API
      const response = await apiService.addMember(memberName)
      
      if (response.success) {
        console.log(`Membre "${memberName}" ajouté avec succès`)
        
        // 4. Mettre à jour l'état local
        setMembers(prev => {
          const updatedMembers = [...prev, memberName]
          // Mettre à jour le localStorage comme fallback
          localStorage.setItem('members', JSON.stringify(updatedMembers))
          return updatedMembers
        })
        
        return true
      } else {
        // 5. Gérer l'erreur de l'API
        const errorMessage = response.error || 'Erreur lors de l\'ajout du membre'
        console.error('Erreur API:', errorMessage)
        
        // 6. Fallback: ajouter en local si l'API échoue
        console.warn('Échec de l\'API, ajout local du membre')
        
        setMembers(prev => {
          const updatedMembers = [...prev, memberName]
          localStorage.setItem('members', JSON.stringify(updatedMembers))
          return updatedMembers
        })
        
        return true // On retourne true car le membre a été ajouté en local
      }
    } catch (error) {
      // 7. Gérer les erreurs inattendues
      const errorMessage = error instanceof Error 
        ? `Erreur lors de l'ajout du membre: ${error.message}`
        : 'Une erreur inconnue est survenue lors de l\'ajout du membre'
      
      console.error('Erreur inattendue:', error)
      setError(errorMessage)
      return false
    } finally {
      setLoading(false)
    }
  }, [members, setMembers, setError, setLoading]) // Dépendances: état et setters utilisés

  const removeMember = useCallback(async (name: string): Promise<boolean> => {
    setLoading(true)
    setError(null)
    
    try {
      console.log(`Suppression du membre: ${name}`)
      
      // 1. Vérifier que le membre existe
      if (!members.includes(name)) {
        throw new Error('Ce membre n\'existe pas')
      }
      
      // 2. Tenter de supprimer le membre via l'API
      const response = await apiService.removeMember(name)
      
      if (response.success) {
        console.log(`Membre "${name}" supprimé avec succès`)
        
        // 3. Mettre à jour l'état local
        setMembers(prev => {
          const updatedMembers = prev.filter(member => member !== name)
          // Mettre à jour le localStorage comme fallback
          localStorage.setItem('members', JSON.stringify(updatedMembers))
          return updatedMembers
        })
        
        return true
      } else {
        // 4. Gérer l'erreur de l'API
        const errorMessage = response.error || 'Erreur lors de la suppression du membre'
        console.error('Erreur API:', errorMessage)
        
        // 5. Fallback: supprimer en local si l'API échoue
        console.warn('Échec de l\'API, suppression locale du membre')
        
        setMembers(prev => {
          const updatedMembers = prev.filter(member => member !== name)
          localStorage.setItem('members', JSON.stringify(updatedMembers))
          return updatedMembers
        })
        
        return true // On retourne true car le membre a été supprimé en local
      }
    } catch (error) {
      // 6. Gérer les erreurs inattendues
      const errorMessage = error instanceof Error 
        ? `Erreur lors de la suppression du membre: ${error.message}`
        : 'Une erreur inconnue est survenue lors de la suppression du membre'
      setError(errorMessage)
      return false
    } finally {
      setLoading(false)
    }
  }, [tasks, setTasks, setError, setLoading]) // Dépendances: état et setters utilisés

  // Actions pour les catégories (gérées côté frontend uniquement)
  const addCategory = useCallback(async (name: string): Promise<boolean> => {
    // Les catégories sont fixes côté frontend, pas de modification possible
    console.warn('Ajout de catégorie non supporté - liste fixe côté frontend')
    return false
  }, [tasks])

  const removeCategory = useCallback(async (name: string): Promise<boolean> => {
    // Les catégories sont fixes côté frontend, pas de modification possible
    console.warn('Suppression de catégorie non supportée - liste fixe côté frontend')
    return false
  }, [tasks])

  const refreshData = useCallback(async () => {
    await loadData()
  }, [loadData])

  const clearError = useCallback(() => {
    setError(null)
  }, [tasks, setTasks, setError, setLoading]) // Dépendances: état et setters utilisés

  // Fonctions utilitaires pour TaskAssignment
  const getTasksByMember = useCallback((memberName: string): Todo[] => {
    return tasks.filter(task => task.member === memberName)
  }, [tasks]) // Dépendance: tasks

  const getTasksByCategory = useCallback((categoryName: string): Todo[] => {
    return tasks.filter(task => task.categorie === categoryName)
  }, [tasks]) // Dépendance: tasks

  return {
    // État
    tasks,
    members,
    categories,
    loading,
    error,
    
    // Actions
    createTask,
    updateTask,
    deleteTask,
    deleteTasks,
    toggleTaskStatus,
    addMember,
    removeMember,
    addCategory,
    removeCategory,
    
    // Fonctions utilitaires
    getTasksByMember,
    getTasksByCategory,
    refreshData,
    clearError,
  }
}
