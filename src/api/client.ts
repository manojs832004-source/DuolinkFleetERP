import axios from 'axios'

// Ensure we have a fallback for development if VITE_API_URL is not set
const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export const apiClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request Interceptor: Attach JWT Token
apiClient.interceptors.request.use(
  (config) => {
    // In a real app, retrieve the token from secure storage (e.g., localStorage, sessionStorage, or Zustand store)
    const token = localStorage.getItem('jwt_token')
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response Interceptor: Handle Global Errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle 401 Unauthorized globally (e.g., redirect to login or trigger refresh token)
    if (error.response?.status === 401) {
      console.warn('Unauthorized request. Token may have expired.')
      // e.g., window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)
