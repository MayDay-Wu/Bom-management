<template>
  <div class="login-container">
    <div class="login-card">
      <div class="login-header">
        <h1 class="login-title">呆滯庫存管理系統</h1>
        <p class="login-subtitle">請選擇您的身份登入</p>
      </div>

      <el-form
        ref="loginFormRef"
        :model="loginForm"
        :rules="loginRules"
        class="login-form"
        size="large"
      >
        <el-form-item prop="username">
          <el-input
            v-model="loginForm.username"
            placeholder="請輸入使用者名稱"
            prefix-icon="User"
          />
        </el-form-item>

        <el-form-item prop="password">
          <el-input
            v-model="loginForm.password"
            type="password"
            placeholder="請輸入密碼"
            prefix-icon="Lock"
            show-password
          />
        </el-form-item>

        <el-form-item prop="role">
          <el-select
            v-model="loginForm.role"
            placeholder="請選擇身份"
            style="width: 100%"
          >
            <el-option
              label="倉管人員"
              value="warehouse"
            >
              <div class="role-option">
                <el-icon><Box /></el-icon>
                <span>倉管人員</span>
                <small>管理庫存、處理預約</small>
              </div>
            </el-option>
            <el-option
              label="工程師"
              value="engineer"
            >
              <div class="role-option">
                <el-icon><Tools /></el-icon>
                <span>工程師</span>
                <small>查詢庫存、預約零件</small>
              </div>
            </el-option>
            <el-option
              label="管理員"
              value="admin"
            >
              <div class="role-option">
                <el-icon><UserFilled /></el-icon>
                <span>管理員</span>
                <small>系統管理、使用者管理</small>
              </div>
            </el-option>
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button
            type="primary"
            size="large"
            style="width: 100%"
            :loading="loading"
            @click="handleLogin"
          >
            登入
          </el-button>
        </el-form-item>
      </el-form>

      <div class="login-footer">
        <p class="demo-note">
          <el-icon><InfoFilled /></el-icon>
          Demo模式：可使用任意帳號密碼登入
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '../stores/user'

const router = useRouter()
const userStore = useUserStore()

const loginFormRef = ref()
const loading = ref(false)

const loginForm = reactive({
  username: '',
  password: '',
  role: ''
})

const loginRules = {
  username: [
    { required: true, message: '請輸入使用者名稱', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '請輸入密碼', trigger: 'blur' }
  ],
  role: [
    { required: true, message: '請選擇身份', trigger: 'change' }
  ]
}

const handleLogin = async () => {
  if (!loginFormRef.value) return
  
  try {
    const valid = await loginFormRef.value.validate()
    if (!valid) return

    loading.value = true
    
    const result = await userStore.login(loginForm)
    
    if (result.success) {
      ElMessage.success('登入成功！')
      // 根據角色重定向到適合的頁面
      const redirectRoutes = {
        warehouse: '/dashboard/inventory',
        engineer: '/dashboard/search', 
        admin: '/dashboard/inventory'
      }
      const redirectTo = redirectRoutes[result.user.role] || '/dashboard/inventory'
      router.push(redirectTo)
    } else {
      ElMessage.error(result.error || '登入失敗')
    }
  } catch (error) {
    ElMessage.error('登入發生錯誤')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-container {
  height: 100vh;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
  box-sizing: border-box;
}

.login-card {
  background: rgba(255, 255, 255, 0.95);
  padding: 40px;
  border-radius: 12px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);
  width: 100%;
  max-width: 400px;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.login-title {
  color: #2c3e50;
  margin: 0 0 10px 0;
  font-size: 1.8rem;
  font-weight: 600;
}

.login-subtitle {
  color: #7f8c8d;
  margin: 0;
  font-size: 0.9rem;
}

.login-form {
  margin-bottom: 20px;
}

.role-option {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-direction: column;
  text-align: left;
  width: 100%;
}

.role-option span {
  font-weight: 500;
}

.role-option small {
  color: #909399;
  font-size: 0.8rem;
}

.login-footer {
  text-align: center;
}

.demo-note {
  color: #909399;
  font-size: 0.8rem;
  margin: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
}

/* 工業風格按鈕 */
:deep(.el-button--primary) {
  background-color: #3498db;
  border-color: #3498db;
  font-weight: 500;
  letter-spacing: 0.5px;
}

:deep(.el-button--primary:hover) {
  background-color: #2980b9;
  border-color: #2980b9;
}

/* 表單樣式 */
:deep(.el-input__wrapper) {
  border-radius: 6px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

:deep(.el-select .el-input__wrapper) {
  border-radius: 6px;
}
</style>