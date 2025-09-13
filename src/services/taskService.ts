import { Todo, Priority } from '../pages/Home'

export interface TaskFilters {
  priority?: Priority | 'Tous'
  member?: string
  search?: string
  status?: 'completed' | 'pending' | 'all'
}

export interface TaskSortOptions {
  sortBy: 'date' | 'date-asc' | 'priority' | 'member' | 'status' | 'title'
}

export class TaskService {
  private static readonly STORAGE_KEY = 'todos'

  /**
   * Récupère toutes les tâches depuis localStorage
   */
  static getAllTasks(): Todo[] {
    try {
      const tasks = localStorage.getItem(this.STORAGE_KEY)
      return tasks ? JSON.parse(tasks) : []
    } catch (error) {
      console.error('Erreur lors de la récupération des tâches:', error)
      return []
    }
  }

  /**
   * Sauvegarde les tâches dans localStorage
   */
  private static saveTasks(tasks: Todo[]): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(tasks))
    } catch (error) {
      console.error('Erreur lors de la sauvegarde des tâches:', error)
    }
  }

  /**
   * Crée une nouvelle tâche avec assignation à un membre
   */
  static createTask(taskData: {
    title: string
    priority: Priority
    member: string
    categorie: string
    deadline?: string
  }): Todo {
    const tasks = this.getAllTasks()
    
    const newTask: Todo = {
      id: Date.now(),
      title: taskData.title,
      priority: taskData.priority,
      isDone: false,
      member: taskData.member,
      categorie: taskData.categorie,
      deadline: taskData.deadline,
      createdAt: Date.now()
    }

    tasks.push(newTask)
    this.saveTasks(tasks)
    
    return newTask
  }

  /**
   * Modifie une tâche existante
   */
  static updateTask(taskId: number, updates: Partial<Omit<Todo, 'id' | 'createdAt'>>): Todo | null {
    const tasks = this.getAllTasks()
    const taskIndex = tasks.findIndex(task => task.id === taskId)
    
    if (taskIndex === -1) {
      console.error(`Tâche avec l'ID ${taskId} non trouvée`)
      return null
    }

    // Mise à jour de la tâche
    tasks[taskIndex] = {
      ...tasks[taskIndex],
      ...updates
    }

    this.saveTasks(tasks)
    return tasks[taskIndex]
  }

  /**
   * Supprime une tâche
   */
  static deleteTask(taskId: number): boolean {
    const tasks = this.getAllTasks()
    const initialLength = tasks.length
    const filteredTasks = tasks.filter(task => task.id !== taskId)
    
    if (filteredTasks.length === initialLength) {
      console.error(`Tâche avec l'ID ${taskId} non trouvée`)
      return false
    }

    this.saveTasks(filteredTasks)
    return true
  }

  /**
   * Supprime plusieurs tâches
   */
  static deleteTasks(taskIds: number[]): number {
    const tasks = this.getAllTasks()
    const filteredTasks = tasks.filter(task => !taskIds.includes(task.id))
    const deletedCount = tasks.length - filteredTasks.length
    
    this.saveTasks(filteredTasks)
    return deletedCount
  }

  /**
   * Marque une tâche comme terminée/non terminée
   */
  static toggleTaskStatus(taskId: number): Todo | null {
    const tasks = this.getAllTasks()
    const taskIndex = tasks.findIndex(task => task.id === taskId)
    
    if (taskIndex === -1) {
      console.error(`Tâche avec l'ID ${taskId} non trouvée`)
      return null
    }

    tasks[taskIndex].isDone = !tasks[taskIndex].isDone
    this.saveTasks(tasks)
    
    return tasks[taskIndex]
  }

  /**
   * Récupère une tâche par son ID
   */
  static getTaskById(taskId: number): Todo | null {
    const tasks = this.getAllTasks()
    return tasks.find(task => task.id === taskId) || null
  }

  /**
   * Filtre les tâches selon les critères donnés
   */
  static filterTasks(filters: TaskFilters): Todo[] {
    const tasks = this.getAllTasks()
    
    return tasks.filter(task => {
      // Filtre par priorité
      if (filters.priority && filters.priority !== 'Tous' && task.priority !== filters.priority) {
        return false
      }

      // Filtre par membre
      if (filters.member && filters.member !== 'Tous' && task.member !== filters.member) {
        return false
      }


      // Filtre par statut
      if (filters.status) {
        if (filters.status === 'completed' && !task.isDone) return false
        if (filters.status === 'pending' && task.isDone) return false
      }

      // Filtre par recherche textuelle
      if (filters.search && filters.search.trim() !== '') {
        const searchLower = filters.search.toLowerCase()
        const searchMatch = task.title.toLowerCase().includes(searchLower) ||
                           task.member.toLowerCase().includes(searchLower)
        
        if (!searchMatch) {
          return false
        }
      }

      return true
    })
  }

  /**
   * Trie les tâches selon les options données
   */
  static sortTasks(tasks: Todo[], options: TaskSortOptions): Todo[] {
    return [...tasks].sort((a, b) => {
      switch (options.sortBy) {
        case 'date':
          return (b.createdAt || b.id) - (a.createdAt || a.id)
        
        case 'date-asc':
          return (a.createdAt || a.id) - (b.createdAt || b.id)
        
        case 'priority':
          const priorityOrder: Record<Priority, number> = { 
            'Urgente': 1, 
            'Moyenne': 2, 
            'Basse': 3 
          }
          return priorityOrder[a.priority] - priorityOrder[b.priority]
        
        case 'member':
          return a.member.localeCompare(b.member)
        
        case 'status':
          return Number(a.isDone) - Number(b.isDone)
        
        case 'title':
          return a.title.localeCompare(b.title)
        
        default:
          return 0
      }
    })
  }

  /**
   * Récupère les statistiques des tâches
   */
  static getTaskStats(): {
    total: number
    completed: number
    pending: number
    byPriority: Record<Priority, number>
    byMember: Record<string, number>
    byCategory: Record<string, number>
  } {
    const tasks = this.getAllTasks()
    
    const stats = {
      total: tasks.length,
      completed: tasks.filter(t => t.isDone).length,
      pending: tasks.filter(t => !t.isDone).length,
      byPriority: { 'Urgente': 0, 'Moyenne': 0, 'Basse': 0 } as Record<Priority, number>,
      byMember: {} as Record<string, number>,
      byCategory: {} as Record<string, number>
    }

    tasks.forEach(task => {
      // Statistiques par priorité
      stats.byPriority[task.priority]++
      
      // Statistiques par membre
      stats.byMember[task.member] = (stats.byMember[task.member] || 0) + 1
      
      // Statistiques par catégorie
      stats.byCategory[task.categorie] = (stats.byCategory[task.categorie] || 0) + 1
    })

    return stats
  }

  /**
   * Récupère les tâches assignées à un membre spécifique
   */
  static getTasksByMember(memberName: string): Todo[] {
    const tasks = this.getAllTasks()
    return tasks.filter(task => task.member === memberName)
  }

  /**
   * Récupère les tâches d'une catégorie spécifique
   */
  static getTasksByCategory(categoryName: string): Todo[] {
    const tasks = this.getAllTasks()
    return tasks.filter(task => task.categorie === categoryName)
  }

  /**
   * Récupère les tâches avec une deadline proche (dans les X jours)
   */
  static getTasksWithUpcomingDeadline(daysAhead: number = 7): Todo[] {
    const tasks = this.getAllTasks()
    const now = new Date()
    const futureDate = new Date(now.getTime() + (daysAhead * 24 * 60 * 60 * 1000))
    
    return tasks.filter(task => {
      if (!task.deadline) return false
      const deadline = new Date(task.deadline)
      return deadline >= now && deadline <= futureDate && !task.isDone
    })
  }

  /**
   * Exporte toutes les tâches au format JSON
   */
  static exportTasks(): string {
    const tasks = this.getAllTasks()
    return JSON.stringify(tasks, null, 2)
  }

  /**
   * Importe des tâches depuis un JSON
   */
  static importTasks(jsonData: string, replaceExisting: boolean = false): boolean {
    try {
      const importedTasks: Todo[] = JSON.parse(jsonData)
      
      // Validation basique
      if (!Array.isArray(importedTasks)) {
        throw new Error('Les données importées ne sont pas un tableau')
      }

      let existingTasks = replaceExisting ? [] : this.getAllTasks()
      
      // Éviter les doublons d'ID
      const existingIds = new Set(existingTasks.map(t => t.id))
      const tasksToImport = importedTasks.filter(task => !existingIds.has(task.id))
      
      const allTasks = [...existingTasks, ...tasksToImport]
      this.saveTasks(allTasks)
      
      return true
    } catch (error) {
      console.error('Erreur lors de l\'importation des tâches:', error)
      return false
    }
  }
}
