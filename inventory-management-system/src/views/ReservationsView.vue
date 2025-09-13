<template>
  <div class="reservations-view">
    <div class="page-header">
      <h2 class="page-title">預約管理</h2>
      <div class="page-actions">
        <el-button type="primary" @click="refreshData">
          <el-icon><Refresh /></el-icon>
          刷新資料
        </el-button>
      </div>
    </div>

    <!-- 統計卡片 -->
    <div class="stats-cards">
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-value">{{ stats.pending }}</div>
          <div class="stat-label">待處理</div>
        </div>
        <el-icon class="stat-icon pending"><Clock /></el-icon>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-value">{{ stats.approved }}</div>
          <div class="stat-label">已批准</div>
        </div>
        <el-icon class="stat-icon approved"><CircleCheck /></el-icon>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-value">{{ stats.completed }}</div>
          <div class="stat-label">已完成</div>
        </div>
        <el-icon class="stat-icon completed"><Select /></el-icon>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <div class="stat-value">{{ stats.rejected }}</div>
          <div class="stat-label">已拒絕</div>
        </div>
        <el-icon class="stat-icon rejected"><CircleClose /></el-icon>
      </el-card>
    </div>

    <!-- 篩選區域 -->
    <el-card class="filter-card" shadow="never">
      <el-form :model="filterForm" inline>
        <el-form-item label="預約狀態">
          <el-select
            v-model="filterForm.status"
            placeholder="請選擇狀態"
            clearable
            style="width: 150px"
          >
            <el-option label="待處理" value="pending" />
            <el-option label="已批准" value="approved" />
            <el-option label="已完成" value="completed" />
            <el-option label="已拒絕" value="rejected" />
          </el-select>
        </el-form-item>
        <el-form-item label="預約人員">
          <el-input
            v-model="filterForm.requester"
            placeholder="請輸入預約人員"
            clearable
            style="width: 150px"
          />
        </el-form-item>
        <el-form-item label="專案名稱">
          <el-input
            v-model="filterForm.projectName"
            placeholder="請輸入專案名稱"
            clearable
            style="width: 150px"
          />
        </el-form-item>
        <el-form-item label="預約日期">
          <el-date-picker
            v-model="filterForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="開始日期"
            end-placeholder="結束日期"
            style="width: 240px"
          />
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

    <!-- 預約清單 -->
    <el-card class="table-card" shadow="never">
      <el-table
        :data="reservationList"
        style="width: 100%"
        stripe
        border
        :loading="loading"
        :default-sort="{ prop: 'requestedAt', order: 'descending' }"
      >
        <el-table-column prop="id" label="預約編號" width="100" />
        <el-table-column prop="projectName" label="專案名稱" width="150" />
        <el-table-column prop="requester" label="預約人員" width="100" />
        <el-table-column label="預約項目" min-width="200">
          <template #default="{ row }">
            <div class="items-summary">
              <div v-for="item in row.items.slice(0, 2)" :key="item.id" class="item-line">
                {{ item.name }} ({{ item.model }}) × {{ item.requestedQuantity }}
              </div>
              <div v-if="row.items.length > 2" class="more-items">
                還有 {{ row.items.length - 2 }} 項...
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="totalQuantity" label="總數量" width="80" align="center" />
        <el-table-column prop="priority" label="優先級" width="80">
          <template #default="{ row }">
            <el-tag
              :type="getPriorityTagType(row.priority)"
              size="small"
            >
              {{ getPriorityName(row.priority) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="狀態" width="100">
          <template #default="{ row }">
            <el-tag
              :type="getStatusTagType(row.status)"
              size="small"
            >
              {{ getStatusName(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="requestedAt" label="預約時間" width="160">
          <template #default="{ row }">
            {{ formatDate(row.requestedAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              @click="viewDetails(row)"
            >
              查看
            </el-button>
            <template v-if="userStore.hasRole(['warehouse', 'admin']) && row.status === 'pending'">
              <el-button
                type="success"
                size="small"
                @click="approveReservation(row)"
              >
                批准
              </el-button>
              <el-button
                type="danger"
                size="small"
                @click="rejectReservation(row)"
              >
                拒絕
              </el-button>
            </template>
            <template v-if="userStore.hasRole(['warehouse', 'admin']) && row.status === 'approved'">
              <el-button
                type="warning"
                size="small"
                @click="completeReservation(row)"
              >
                完成
              </el-button>
            </template>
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

    <!-- 詳情對話框 -->
    <ReservationDetails
      v-model:visible="showDetailsDialog"
      :reservation="currentReservation"
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '../stores/user'
import { useReservationsStore } from '../stores/reservations'
import ReservationDetails from '../components/ReservationDetails.vue'

const userStore = useUserStore()
const reservationsStore = useReservationsStore()

// 響應式資料
const loading = ref(false)
const reservationList = ref([])
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)
const showDetailsDialog = ref(false)
const currentReservation = ref(null)

const filterForm = reactive({
  status: '',
  requester: '',
  projectName: '',
  dateRange: []
})

// 模擬資料
const mockReservationData = [
  {
    id: 'RES001',
    projectName: '智能門鎖開發',
    projectCode: 'SL2024-001',
    requester: '張工程師',
    items: [
      { id: 1, name: '電阻器', model: 'R001', requestedQuantity: 10 },
      { id: 4, name: '電容器', model: 'C100', requestedQuantity: 5 }
    ],
    totalQuantity: 15,
    priority: 'high',
    status: 'pending',
    expectedDate: new Date('2024-02-01'),
    purpose: '智能門鎖控制電路開發需要精密電阻器和電容器',
    requestedAt: new Date('2024-01-20T10:30:00'),
    notes: '緊急項目，請優先處理'
  },
  {
    id: 'RES002',
    projectName: '機械臂組裝',
    projectCode: 'ARM2024-002',
    requester: '李工程師',
    items: [
      { id: 2, name: '螺絲', model: 'M4x20', requestedQuantity: 20 }
    ],
    totalQuantity: 20,
    priority: 'medium',
    status: 'approved',
    expectedDate: new Date('2024-02-05'),
    purpose: '機械臂關節組裝使用',
    requestedAt: new Date('2024-01-19T14:15:00'),
    approvedAt: new Date('2024-01-20T09:00:00'),
    approvedBy: '王倉管'
  }
]

// 計算統計資料
const stats = computed(() => {
  return {
    pending: reservationList.value.filter(r => r.status === 'pending').length,
    approved: reservationList.value.filter(r => r.status === 'approved').length,
    completed: reservationList.value.filter(r => r.status === 'completed').length,
    rejected: reservationList.value.filter(r => r.status === 'rejected').length
  }
})

// 方法
const loadReservationData = () => {
  loading.value = true
  setTimeout(() => {
    let filteredData = [...mockReservationData]
    
    // 應用篩選
    if (filterForm.status) {
      filteredData = filteredData.filter(item => item.status === filterForm.status)
    }
    
    if (filterForm.requester) {
      filteredData = filteredData.filter(item => 
        item.requester.includes(filterForm.requester)
      )
    }
    
    if (filterForm.projectName) {
      filteredData = filteredData.filter(item => 
        item.projectName.includes(filterForm.projectName)
      )
    }
    
    reservationList.value = filteredData
    total.value = filteredData.length
    loading.value = false
  }, 500)
}

const refreshData = () => {
  loadReservationData()
  ElMessage.success('資料已刷新')
}

const handleSearch = () => {
  currentPage.value = 1
  loadReservationData()
}

const resetFilter = () => {
  Object.keys(filterForm).forEach(key => {
    if (key === 'dateRange') {
      filterForm[key] = []
    } else {
      filterForm[key] = ''
    }
  })
  currentPage.value = 1
  loadReservationData()
}

const viewDetails = (reservation) => {
  currentReservation.value = reservation
  showDetailsDialog.value = true
}

const approveReservation = async (reservation) => {
  try {
    await ElMessageBox.confirm(
      `確定要批准 "${reservation.projectName}" 的預約嗎？`,
      '確認批准',
      {
        confirmButtonText: '批准',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    // TODO: 實際API調用
    ElMessage.success('預約已批准')
    loadReservationData()
  } catch {
    // 使用者取消
  }
}

const rejectReservation = async (reservation) => {
  try {
    const { value: reason } = await ElMessageBox.prompt(
      '請輸入拒絕原因：',
      '拒絕預約',
      {
        confirmButtonText: '確定',
        cancelButtonText: '取消',
        inputPattern: /.+/,
        inputErrorMessage: '請輸入拒絕原因'
      }
    )
    
    // TODO: 實際API調用
    ElMessage.success('預約已拒絕')
    loadReservationData()
  } catch {
    // 使用者取消
  }
}

const completeReservation = async (reservation) => {
  try {
    await ElMessageBox.confirm(
      `確定要標記 "${reservation.projectName}" 的預約為已完成嗎？`,
      '確認完成',
      {
        confirmButtonText: '完成',
        cancelButtonText: '取消',
        type: 'success'
      }
    )
    
    // TODO: 實際API調用
    ElMessage.success('預約已標記為完成')
    loadReservationData()
  } catch {
    // 使用者取消
  }
}

const handleSizeChange = (size) => {
  pageSize.value = size
  loadReservationData()
}

const handleCurrentChange = (page) => {
  currentPage.value = page
  loadReservationData()
}

// 輔助方法
const getPriorityTagType = (priority) => {
  const types = {
    high: 'danger',
    medium: 'warning',
    low: 'info'
  }
  return types[priority] || 'info'
}

const getPriorityName = (priority) => {
  const names = {
    high: '高',
    medium: '中',
    low: '低'
  }
  return names[priority] || priority
}

const getStatusTagType = (status) => {
  const types = {
    pending: 'warning',
    approved: 'success',
    completed: 'primary',
    rejected: 'danger'
  }
  return types[status] || 'info'
}

const getStatusName = (status) => {
  const names = {
    pending: '待處理',
    approved: '已批准',
    completed: '已完成',
    rejected: '已拒絕'
  }
  return names[status] || status
}

const formatDate = (date) => {
  return new Date(date).toLocaleString('zh-TW')
}

// 生命週期
onMounted(() => {
  loadReservationData()
})
</script>

<style scoped>
.reservations-view {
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

.stats-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 15px;
  margin-bottom: 20px;
}

.stat-card {
  position: relative;
  overflow: hidden;
}

.stat-card :deep(.el-card__body) {
  padding: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 2rem;
  font-weight: bold;
  color: #2c3e50;
  margin-bottom: 5px;
}

.stat-label {
  color: #7f8c8d;
  font-size: 0.9rem;
}

.stat-icon {
  font-size: 2.5rem;
  opacity: 0.6;
}

.stat-icon.pending {
  color: #e6a23c;
}

.stat-icon.approved {
  color: #67c23a;
}

.stat-icon.completed {
  color: #409eff;
}

.stat-icon.rejected {
  color: #f56c6c;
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

.items-summary {
  font-size: 0.9rem;
}

.item-line {
  margin-bottom: 3px;
  color: #2c3e50;
}

.more-items {
  color: #909399;
  font-style: italic;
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

/* 響應式設計 */
@media (max-width: 1200px) {
  .stats-cards {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .stats-cards {
    grid-template-columns: 1fr;
  }
}
</style>