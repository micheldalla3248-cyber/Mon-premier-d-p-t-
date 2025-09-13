import { Todo, Priority } from '../pages/Home'
import { API_CONFIG } from '../config/api.config'

interface ApiResponse<T> {
  success: boolean
  data?: T
  message?: string
  error?: string
}

interface LoginCredentials {
  email: string
  password: string
}

interface RegisterData {
  name: string
  email: string
  password: string
}

interface User {
  id?: string
  name: string
  email: string
  password: string
  token?: string
}

class ApiService {
  private token: string | null = null

  constructor() {
    // Récupérer le token depuis localStorage au démarrage
    this.token = localStorage.getItem('authToken')
  }

  // Configuration des headers pour les requêtes
  private getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    }

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`
    }

    return headers
  }

  // Méthode générique pour les appels API avec fallback localStorage
  private async apiCall<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${API_CONFIG.BASE_URL}${endpoint}`
    console.log(`[API] Appel à: ${url}`, { options })

    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 10000) // 10s timeout

      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...this.getHeaders(),
          ...options.headers,
        },
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      // Vérifier si la réponse est vide
      const responseText = await response.text()
      let data: any = {}
      
      try {
        data = responseText ? JSON.parse(responseText) : {}
      } catch (e) {
        console.error('Erreur de parsing JSON:', e, 'Réponse brute:', responseText)
        return {
          success: false,
          error: 'Réponse invalide du serveur',
        }
      }

      console.log(`[API] Réponse de ${url}:`, { status: response.status, data })

      if (!response.ok) {
        return {
          success: false,
          error: data.message || `Erreur HTTP ${response.status}: ${response.statusText}`,
        }
      }

      return {
        success: true,
        data: data.data || data,
        message: data.message,
      }
    } catch (error) {
      console.warn('API indisponible, utilisation de localStorage:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Backend indisponible',
      }
    }
  }

  // === AUTHENTIFICATION ===

  async login(credentials: LoginCredentials): Promise<ApiResponse<User>> {
    console.log('Tentative de connexion avec:', { email: credentials.email })
    
    try {
      const response = await this.apiCall<User>(API_CONFIG.ENDPOINTS.LOGIN, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      })

      console.log('Réponse de connexion:', response)

      if (response.success && response.data?.token) {
        this.token = response.data.token
        localStorage.setItem('authToken', this.token)
        localStorage.setItem('user', JSON.stringify(response.data))
        console.log('Connexion réussie, token enregistré')
      } else {
        console.error('Échec de la connexion:', response.error)
      }

      return response
    } catch (error) {
      console.error('Erreur lors de la connexion:', error)
      return {
        success: false,
        error: 'Impossible de se connecter au serveur',
      }
    }
  }

  async register(userData: RegisterData): Promise<ApiResponse<User>> {
    console.log('Tentative d\'inscription avec les données:', {
      name: userData.name,
      email: userData.email,
      password: '***' // Ne pas logger le mot de passe réel
    })
    
    try {
      const response = await this.apiCall<User>(API_CONFIG.ENDPOINTS.REGISTER, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      })

      console.log('Réponse d\'inscription:', response)

      if (response.success && response.data?.token) {
        this.token = response.data.token
        localStorage.setItem('authToken', this.token)
        localStorage.setItem('user', JSON.stringify(response.data))
        console.log('Inscription réussie, utilisateur connecté')
      } else {
        console.error('Échec de l\'inscription:', response.error)
      }

      return response
    } catch (error) {
      console.error('Erreur lors de l\'inscription:', error)
      return {
        success: false,
        error: 'Impossible de se connecter au serveur d\'inscription',
      }
    }
  }

  logout(): void {
    this.token = null
    localStorage.removeItem('authToken')
    localStorage.removeItem('user')
  }

  // === TÂCHES ===

  async getTasks(): Promise<ApiResponse<Todo[]>> {
    return this.apiCall<Todo[]>(API_CONFIG.ENDPOINTS.TASKS)
  }

  async createTask(taskData: {
    title: string
    priority: Priority
    member: string
    categorie: string
    deadline?: string
  }): Promise<ApiResponse<Todo>> {
    return this.apiCall<Todo>(API_CONFIG.ENDPOINTS.TASKS, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(taskData),
    })
  }

  async updateTask(
    taskId: number,
    updates: Partial<Omit<Todo, 'id' | 'createdAt'>>
  ): Promise<ApiResponse<Todo>> {
    return this.apiCall<Todo>(API_CONFIG.ENDPOINTS.TASK_BY_ID(taskId), {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updates),
    })
  }

  async deleteTask(taskId: number): Promise<ApiResponse<void>> {
    return this.apiCall<void>(API_CONFIG.ENDPOINTS.TASK_BY_ID(taskId), {
      method: 'DELETE',
    })
  }

  async deleteTasks(taskIds: number[]): Promise<ApiResponse<void>> {
    return this.apiCall<void>(API_CONFIG.ENDPOINTS.BULK_DELETE_TASKS, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ taskIds }),
    })
  }

  async toggleTaskStatus(taskId: number): Promise<ApiResponse<Todo>> {
    return this.apiCall<Todo>(API_CONFIG.ENDPOINTS.TOGGLE_TASK(taskId), {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
    })
  }

  // === MEMBRES ===

  async getMembers(): Promise<ApiResponse<string[]>> {
    return this.apiCall<string[]>(API_CONFIG.ENDPOINTS.MEMBERS)
  }

  async addMember(name: string): Promise<ApiResponse<string>> {
    return this.apiCall<string>(API_CONFIG.ENDPOINTS.MEMBERS, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name }),
    })
  }

  async removeMember(name: string): Promise<ApiResponse<void>> {
    return this.apiCall<void>(API_CONFIG.ENDPOINTS.MEMBER_BY_NAME(name), {
      method: 'DELETE',
    })
  }

  // === CATÉGORIES (gérées côté frontend uniquement) ===
  // Le backend n'a pas de gestion des catégories, on utilise une liste fixe

  // === STATISTIQUES ===

  async getStats(): Promise<ApiResponse<{
    total: number
    completed: number
    pending: number
    byPriority: Record<Priority, number>
    byMember: Record<string, number>
    byCategory: Record<string, number>
  }>> {
    return this.apiCall(API_CONFIG.ENDPOINTS.STATS)
  }
}

// Instance singleton
export const apiService = new ApiService()
export default apiService
