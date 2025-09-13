<template>
  <div class="users-view">
    <div class="page-header">
      <h2 class="page-title">使用者管理</h2>
      <div class="page-actions">
        <el-button
          type="primary"
          @click="showAddDialog = true"
        >
          <el-icon><UserFilled /></el-icon>
          新增使用者
        </el-button>
      </div>
    </div>

    <!-- 搜尋篩選區域 -->
    <el-card class="filter-card" shadow="never">
      <el-form :model="filterForm" inline>
        <el-form-item label="姓名">
          <el-input
            v-model="filterForm.name"
            placeholder="請輸入姓名"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="角色">
          <el-select
            v-model="filterForm.role"
            placeholder="請選擇角色"
            clearable
            style="width: 150px"
          >
            <el-option label="倉管人員" value="warehouse" />
            <el-option label="工程師" value="engineer" />
            <el-option label="管理員" value="admin" />
          </el-select>
        </el-form-item>
        <el-form-item label="狀態">
          <el-select
            v-model="filterForm.status"
            placeholder="請選擇狀態"
            clearable
            style="width: 120px"
          >
            <el-option label="啟用" value="active" />
            <el-option label="停用" value="inactive" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜尋
          </el-button>
          <el-button @click="resetFilter">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 使用者清單 -->
    <el-card class="table-card" shadow="never">
      <el-table
        :data="userList"
        style="width: 100%"
        stripe
        border
        :loading="loading"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="姓名" width="120" />
        <el-table-column prop="email" label="電子郵件" width="200" />
        <el-table-column prop="role" label="角色" width="120">
          <template #default="{ row }">
            <el-tag
              :type="getRoleTagType(row.role)"
              size="small"
            >
              {{ getRoleName(row.role) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="department" label="部門" width="120" />
        <el-table-column prop="status" label="狀態" width="100">
          <template #default="{ row }">
            <el-tag
              :type="row.status === 'active' ? 'success' : 'danger'"
              size="small"
            >
              {{ row.status === 'active' ? '啟用' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="lastLogin" label="最後登入" width="160">
          <template #default="{ row }">
            {{ row.lastLogin ? formatDate(row.lastLogin) : '從未登入' }}
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="建立時間" width="160">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              @click="editUser(row)"
            >
              編輯
            </el-button>
            <el-button
              :type="row.status === 'active' ? 'warning' : 'success'"
              size="small"
              @click="toggleUserStatus(row)"
            >
              {{ row.status === 'active' ? '停用' : '啟用' }}
            </el-button>
            <el-button
              type="info"
              size="small"
              @click="resetPassword(row)"
            >
              重設密碼
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分頁 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 新增/編輯對話框 -->
    <UserForm
      v-model:visible="showAddDialog"
      :form-data="currentUser"
      @submit="handleSubmit"
    />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import UserForm from '../components/UserForm.vue'

// 響應式資料
const loading = ref(false)
const userList = ref([])
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)
const showAddDialog = ref(false)
const currentUser = ref(null)

const filterForm = reactive({
  name: '',
  role: '',
  status: ''
})

// 模擬資料
const mockUserData = [
  {
    id: 1,
    name: '張三',
    email: 'zhang.san@company.com',
    role: 'warehouse',
    department: '倉儲部',
    status: 'active',
    lastLogin: new Date('2024-01-20T09:30:00'),
    createdAt: new Date('2024-01-01T08:00:00')
  },
  {
    id: 2,
    name: '李四',
    email: 'li.si@company.com',
    role: 'engineer',
    department: '工程部',
    status: 'active',
    lastLogin: new Date('2024-01-19T14:15:00'),
    createdAt: new Date('2024-01-02T08:00:00')
  },
  {
    id: 3,
    name: '王五',
    email: 'wang.wu@company.com',
    role: 'admin',
    department: 'IT部',
    status: 'active',
    lastLogin: new Date('2024-01-20T16:45:00'),
    createdAt: new Date('2024-01-01T08:00:00')
  },
  {
    id: 4,
    name: '趙六',
    email: 'zhao.liu@company.com',
    role: 'engineer',
    department: '工程部',
    status: 'inactive',
    lastLogin: new Date('2024-01-10T10:20:00'),
    createdAt: new Date('2024-01-05T08:00:00')
  }
]

// 方法
const loadUserData = () => {
  loading.value = true
  setTimeout(() => {
    let filteredData = [...mockUserData]
    
    // 應用篩選
    if (filterForm.name) {
      filteredData = filteredData.filter(user => 
        user.name.includes(filterForm.name)
      )
    }
    
    if (filterForm.role) {
      filteredData = filteredData.filter(user => 
        user.role === filterForm.role
      )
    }
    
    if (filterForm.status) {
      filteredData = filteredData.filter(user => 
        user.status === filterForm.status
      )
    }
    
    userList.value = filteredData
    total.value = filteredData.length
    loading.value = false
  }, 500)
}

const handleSearch = () => {
  currentPage.value = 1
  loadUserData()
}

const resetFilter = () => {
  filterForm.name = ''
  filterForm.role = ''
  filterForm.status = ''
  loadUserData()
}

const editUser = (user) => {
  currentUser.value = { ...user }
  showAddDialog.value = true
}

const toggleUserStatus = async (user) => {
  const action = user.status === 'active' ? '停用' : '啟用'
  try {
    await ElMessageBox.confirm(
      `確定要${action}使用者 "${user.name}" 嗎？`,
      `確認${action}`,
      {
        confirmButtonText: '確定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    // TODO: 實際API調用
    ElMessage.success(`使用者已${action}`)
    loadUserData()
  } catch {
    // 使用者取消
  }
}

const resetPassword = async (user) => {
  try {
    await ElMessageBox.confirm(
      `確定要重設使用者 "${user.name}" 的密碼嗎？\n重設後密碼將為：123456`,
      '確認重設密碼',
      {
        confirmButtonText: '確定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    // TODO: 實際API調用
    ElMessage.success('密碼已重設為：123456')
  } catch {
    // 使用者取消
  }
}

const handleSubmit = (userData) => {
  // TODO: 實際API調用
  ElMessage.success(currentUser.value ? '使用者更新成功' : '使用者新增成功')
  showAddDialog.value = false
  currentUser.value = null
  loadUserData()
}

const handleSizeChange = (size) => {
  pageSize.value = size
  loadUserData()
}

const handleCurrentChange = (page) => {
  currentPage.value = page
  loadUserData()
}

// 輔助方法
const getRoleTagType = (role) => {
  const types = {
    admin: 'danger',
    warehouse: 'success',
    engineer: 'primary'
  }
  return types[role] || 'info'
}

const getRoleName = (role) => {
  const names = {
    admin: '管理員',
    warehouse: '倉管人員',
    engineer: '工程師'
  }
  return names[role] || role
}

const formatDate = (date) => {
  return new Date(date).toLocaleString('zh-TW')
}

// 生命週期
onMounted(() => {
  loadUserData()
})
</script>

<style scoped>
.users-view {
  height: 100%;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-title {
  margin: 0;
  color: #2c3e50;
  font-size: 1.5rem;
  font-weight: 600;
}

.page-actions {
  display: flex;
  gap: 10px;
}

.filter-card {
  margin-bottom: 20px;
}

.filter-card :deep(.el-card__body) {
  padding: 15px 20px;
}

.table-card :deep(.el-card__body) {
  padding: 0;
}

.pagination-container {
  padding: 20px;
  text-align: right;
  border-top: 1px solid #ebeef5;
}

/* 工業風格樣式 */
:deep(.el-table th) {
  background-color: #f8f9fa;
  color: #2c3e50;
  font-weight: 600;
}

:deep(.el-table--border) {
  border-color: #ddd;
}

:deep(.el-table td, .el-table th) {
  border-color: #ddd;
}

:deep(.el-button) {
  border-radius: 4px;
  font-weight: 500;
}
</style>