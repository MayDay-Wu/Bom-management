import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
  const user = ref(null)
  const isAuthenticated = ref(false)

  // 登入
  const login = async (credentials) => {
    try {
      // TODO: 實際API調用
      // const response = await api.post('/auth/login', credentials)
      
      // 模擬登入成功
      const mockUser = {
        id: 1,
        name: credentials.username,
        email: credentials.email || `${credentials.username}@example.com`,
        role: credentials.role || 'engineer' // warehouse, engineer, admin
      }
      
      user.value = mockUser
      isAuthenticated.value = true
      
      // 儲存到localStorage
      localStorage.setItem('user', JSON.stringify(mockUser))
      localStorage.setItem('isAuthenticated', 'true')
      
      return { success: true, user: mockUser }
    } catch (error) {
      console.error('Login error:', error)
      return { success: false, error: error.message }
    }
  }

  // 登出
  const logout = () => {
    user.value = null
    isAuthenticated.value = false
    localStorage.removeItem('user')
    localStorage.removeItem('isAuthenticated')
  }

  // 檢查登入狀態
  const checkAuth = () => {
    const savedUser = localStorage.getItem('user')
    const savedAuth = localStorage.getItem('isAuthenticated')
    
    if (savedUser && savedAuth === 'true') {
      user.value = JSON.parse(savedUser)
      isAuthenticated.value = true
      return true
    }
    return false
  }

  // 檢查使用者角色
  const hasRole = (roles) => {
    if (!user.value?.role) return false
    return Array.isArray(roles) ? roles.includes(user.value.role) : user.value.role === roles
  }

  // 初始化時檢查登入狀態
  checkAuth()

  return {
    user,
    isAuthenticated,
    login,
    logout,
    checkAuth,
    hasRole
  }
})