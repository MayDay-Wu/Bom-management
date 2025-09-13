import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/login'
    },
    {
      path: '/login',
      name: 'Login',
      component: () => import('../views/LoginView.vue')
    },
    {
      path: '/dashboard',
      component: () => import('../layouts/DashboardLayout.vue'),
      meta: { requiresAuth: true },
      children: [
        {
          path: '',
          name: 'Dashboard',
          redirect: 'inventory'
        },
        {
          path: 'inventory',
          name: 'Inventory',
          component: () => import('../views/InventoryView.vue'),
          meta: { role: ['warehouse', 'admin'] }
        },
        {
          path: 'search',
          name: 'Search',
          component: () => import('../views/SearchView.vue'),
          meta: { role: ['engineer', 'admin'] }
        },
        {
          path: 'reservations',
          name: 'Reservations',
          component: () => import('../views/ReservationsView.vue'),
          meta: { role: ['warehouse', 'admin'] }
        },
        {
          path: 'users',
          name: 'Users',
          component: () => import('../views/UsersView.vue'),
          meta: { role: ['admin'] }
        }
      ]
    }
  ]
})

// 路由守衛
router.beforeEach((to, _from, next) => {
  // 獲取使用者信息
  const savedUser = localStorage.getItem('user')
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true'
  
  if (to.meta.requiresAuth) {
    // 檢查使用者是否已登入
    if (!isAuthenticated) {
      next('/login')
      return
    }
    
    // 檢查角色權限
    if (to.meta.role && savedUser) {
      const user = JSON.parse(savedUser)
      
      if (!to.meta.role.includes(user.role)) {
        // 重定向到用戶有權限的首頁
        const redirectRoutes = {
          warehouse: '/dashboard/inventory',
          engineer: '/dashboard/search', 
          admin: '/dashboard/inventory'
        }
        next(redirectRoutes[user.role] || '/login')
        return
      }
    }
  }
  
  next()
})

export default router