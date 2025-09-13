// Configuration de l'API pour le backend déployé
export const API_CONFIG = {
  // URL de base du backend déployé sur Render
  BASE_URL: 'https://gestion-des-t-ches-1.onrender.com/api',
  
  // Endpoints de votre API
  ENDPOINTS: {
    // Authentification
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    
    // Tâches
    TASKS: '/tasks',
    TASK_BY_ID: (id: number) => `/tasks/${id}`,
    TOGGLE_TASK: (id: number) => `/tasks/${id}/toggle`,
    BULK_DELETE_TASKS: '/tasks/bulk-delete',
    
    // Membres
    MEMBERS: '/members',
    MEMBER_BY_NAME: (name: string) => `/members/${encodeURIComponent(name)}`,
    
    // Catégories (non supportées par le backend - gérées côté frontend)
    
    // Statistiques
    STATS: '/stats',
  },
  
  // Configuration des timeouts
  TIMEOUT: 10000, // 10 secondes
  
  // Headers par défaut
  DEFAULT_HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  
  // Configuration de l'authentification
  AUTH: {
    TOKEN_KEY: 'authToken',
    USER_KEY: 'user',
    TOKEN_PREFIX: 'Bearer',
  },
}

// Types pour l'adaptation à votre backend
export interface BackendTaskResponse {
  id: number
  title: string
  priority: 'Urgente' | 'Moyenne' | 'Basse'
  isDone: boolean
  member: string
  categorie: string
  deadline?: string
  createdAt: number
}

export interface BackendUserResponse {
  id: string
  name: string
  email: string
  token?: string
}

export interface BackendApiResponse<T> {
  success: boolean
  data?: T
  message?: string
  error?: string
}

// Fonctions d'adaptation des données
export const adaptTaskFromBackend = (backendTask: any): BackendTaskResponse => {
  // Adaptez cette fonction selon le format de votre backend
  return {
    id: backendTask.id || backendTask._id,
    title: backendTask.title || backendTask.name,
    priority: backendTask.priority || 'Moyenne',
    isDone: backendTask.isDone || backendTask.completed || false,
    member: backendTask.member || backendTask.assignedTo || 'Inconnu',
    categorie: backendTask.categorie || backendTask.category || 'Général',
    deadline: backendTask.deadline || backendTask.dueDate,
    createdAt: backendTask.createdAt || backendTask.created_at || Date.now(),
  }
}

export const adaptTaskToBackend = (frontendTask: Partial<BackendTaskResponse>): any => {
  // Adaptez cette fonction selon le format attendu par votre backend
  return {
    title: frontendTask.title,
    priority: frontendTask.priority,
    completed: frontendTask.isDone,
    assignedTo: frontendTask.member,
    category: frontendTask.categorie,
    dueDate: frontendTask.deadline,
  }
}
