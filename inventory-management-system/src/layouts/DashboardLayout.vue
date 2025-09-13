<template>
  <el-container class="dashboard-layout">
    <!-- 頂部導航欄 -->
    <el-header class="header">
      <div class="header-left">
        <h1 class="app-title">呆滯庫存管理系統</h1>
      </div>
      <div class="header-right">
        <el-dropdown>
          <span class="user-info">
            <el-icon><User /></el-icon>
            {{ userStore.user?.name || '用戶' }}
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item @click="logout">
                <el-icon><SwitchButton /></el-icon>
                登出
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </el-header>

    <el-container>
      <!-- 側邊導航欄 -->
      <el-aside class="sidebar" width="250px">
        <el-menu
          :default-active="$route.path"
          router
          class="sidebar-menu"
          background-color="#2c3e50"
          text-color="#ecf0f1"
          active-text-color="#3498db"
        >
          <!-- 倉管功能 -->
          <template v-if="hasRole(['warehouse', 'admin'])">
            <el-menu-item index="/dashboard/inventory">
              <el-icon><Box /></el-icon>
              <span>庫存管理</span>
            </el-menu-item>
          </template>

          <!-- 工程師功能 -->
          <template v-if="hasRole(['engineer', 'admin'])">
            <el-menu-item index="/dashboard/search">
              <el-icon><Search /></el-icon>
              <span>庫存查詢</span>
            </el-menu-item>
          </template>

          <!-- 預約管理（僅倉管和管理員） -->
          <template v-if="hasRole(['warehouse', 'admin'])">
            <el-menu-item index="/dashboard/reservations">
              <el-icon><Calendar /></el-icon>
              <span>預約管理</span>
            </el-menu-item>
          </template>

          <!-- 管理員功能 -->
          <template v-if="hasRole(['admin'])">
            <el-menu-item index="/dashboard/users">
              <el-icon><UserFilled /></el-icon>
              <span>使用者管理</span>
            </el-menu-item>
          </template>
        </el-menu>
      </el-aside>

      <!-- 主要內容區域 -->
      <el-main class="main-content">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'

const router = useRouter()
const userStore = useUserStore()

const hasRole = (roles) => {
  if (!userStore.user?.role) return false
  return roles.includes(userStore.user.role)
}

const logout = () => {
  userStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.dashboard-layout {
  height: 100vh;
  width: 100%;
  display: flex;
  flex-direction: column;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #34495e;
  color: #ecf0f1;
  padding: 0 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.app-title {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
  color: #ecf0f1;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 8px 12px;
  border-radius: 4px;
  transition: background-color 0.3s;
}

.user-info:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

.sidebar {
  background-color: #2c3e50;
  border-right: 1px solid #34495e;
}

.sidebar-menu {
  border: none;
  height: 100%;
}

.main-content {
  background-color: #f8f9fa;
  padding: 20px;
  overflow-y: auto;
}

/* 工業風格樣式 */
.el-menu-item {
  border-radius: 0;
  margin: 2px 8px;
  transition: all 0.3s;
}

.el-menu-item:hover {
  background-color: #34495e !important;
}

.el-menu-item.is-active {
  background-color: #3498db !important;
  color: #fff !important;
}
</style>