import { useState, useEffect, useCallback } from 'react'
import { Todo, Priority } from '../pages/Home'
import { TaskService, TaskFilters, TaskSortOptions } from '../services/taskService'

export function useTaskService() {
  const [tasks, setTasks] = useState<Todo[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Charger les tâches au montage du composant
  useEffect(() => {
    loadTasks()
  }, [])

  const loadTasks = useCallback(() => {
    try {
      setLoading(true)
      setError(null)
      const allTasks = TaskService.getAllTasks()
      setTasks(allTasks)
    } catch (err) {
      setError('Erreur lors du chargement des tâches')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [])

  const createTask = useCallback((taskData: {
    title: string
    priority: Priority
    member: string
    categorie: string
    deadline?: string
  }) => {
    try {
      setError(null)
      const newTask = TaskService.createTask(taskData)
      setTasks(prev => [...prev, newTask])
      return newTask
    } catch (err) {
      setError('Erreur lors de la création de la tâche')
      console.error(err)
      return null
    }
  }, [])

  const updateTask = useCallback((taskId: number, updates: Partial<Omit<Todo, 'id' | 'createdAt'>>) => {
    try {
      setError(null)
      const updatedTask = TaskService.updateTask(taskId, updates)
      if (updatedTask) {
        setTasks(prev => prev.map(task => 
          task.id === taskId ? updatedTask : task
        ))
        return updatedTask
      }
      return null
    } catch (err) {
      setError('Erreur lors de la modification de la tâche')
      console.error(err)
      return null
    }
  }, [])

  const deleteTask = useCallback((taskId: number) => {
    try {
      setError(null)
      const success = TaskService.deleteTask(taskId)
      if (success) {
        setTasks(prev => prev.filter(task => task.id !== taskId))
      }
      return success
    } catch (err) {
      setError('Erreur lors de la suppression de la tâche')
      console.error(err)
      return false
    }
  }, [])

  const deleteTasks = useCallback((taskIds: number[]) => {
    try {
      setError(null)
      const deletedCount = TaskService.deleteTasks(taskIds)
      if (deletedCount > 0) {
        setTasks(prev => prev.filter(task => !taskIds.includes(task.id)))
      }
      return deletedCount
    } catch (err) {
      setError('Erreur lors de la suppression des tâches')
      console.error(err)
      return 0
    }
  }, [])

  const toggleTaskStatus = useCallback((taskId: number) => {
    try {
      setError(null)
      const updatedTask = TaskService.toggleTaskStatus(taskId)
      if (updatedTask) {
        setTasks(prev => prev.map(task => 
          task.id === taskId ? updatedTask : task
        ))
        return updatedTask
      }
      return null
    } catch (err) {
      setError('Erreur lors du changement de statut')
      console.error(err)
      return null
    }
  }, [])

  const getTaskById = useCallback((taskId: number) => {
    return TaskService.getTaskById(taskId)
  }, [])

  const filterTasks = useCallback((filters: TaskFilters) => {
    return TaskService.filterTasks(filters)
  }, [])

  const sortTasks = useCallback((tasksToSort: Todo[], options: TaskSortOptions) => {
    return TaskService.sortTasks(tasksToSort, options)
  }, [])

  const getTaskStats = useCallback(() => {
    return TaskService.getTaskStats()
  }, [])

  const getTasksByMember = useCallback((memberName: string) => {
    return TaskService.getTasksByMember(memberName)
  }, [])

  const getTasksByCategory = useCallback((categoryName: string) => {
    return TaskService.getTasksByCategory(categoryName)
  }, [])

  const getTasksWithUpcomingDeadline = useCallback((daysAhead: number = 7) => {
    return TaskService.getTasksWithUpcomingDeadline(daysAhead)
  }, [])

  const exportTasks = useCallback(() => {
    return TaskService.exportTasks()
  }, [])

  const importTasks = useCallback((jsonData: string, replaceExisting: boolean = false) => {
    try {
      setError(null)
      const success = TaskService.importTasks(jsonData, replaceExisting)
      if (success) {
        loadTasks() // Recharger les tâches après l'import
      }
      return success
    } catch (err) {
      setError('Erreur lors de l\'importation des tâches')
      console.error(err)
      return false
    }
  }, [loadTasks])

  // Fonction pour assigner une tâche à un membre
  const assignTaskToMember = useCallback((taskId: number, memberName: string) => {
    return updateTask(taskId, { member: memberName })
  }, [updateTask])

  // Fonction pour changer la catégorie d'une tâche
  const changeTaskCategory = useCallback((taskId: number, categoryName: string) => {
    return updateTask(taskId, { categorie: categoryName })
  }, [updateTask])

  // Fonction pour changer la priorité d'une tâche
  const changeTaskPriority = useCallback((taskId: number, priority: Priority) => {
    return updateTask(taskId, { priority })
  }, [updateTask])

  // Fonction pour définir une deadline
  const setTaskDeadline = useCallback((taskId: number, deadline: string) => {
    return updateTask(taskId, { deadline })
  }, [updateTask])

  return {
    // État
    tasks,
    loading,
    error,
    
    // Actions de base
    loadTasks,
    createTask,
    updateTask,
    deleteTask,
    deleteTasks,
    toggleTaskStatus,
    
    // Fonctions de recherche
    getTaskById,
    filterTasks,
    sortTasks,
    getTaskStats,
    getTasksByMember,
    getTasksByCategory,
    getTasksWithUpcomingDeadline,
    
    // Import/Export
    exportTasks,
    importTasks,
    
    // Fonctions d'assignation et de gestion
    assignTaskToMember,
    changeTaskCategory,
    changeTaskPriority,
    setTaskDeadline
  }
}
