<template>
  <div class="search-view">
    <div class="page-header">
      <h2 class="page-title">庫存查詢</h2>
      <div class="page-actions">
        <el-button
          type="primary"
          :disabled="selectedItems.length === 0"
          @click="showReservationDialog = true"
        >
          <el-icon><Calendar /></el-icon>
          預約選中項目 ({{ selectedItems.length }})
        </el-button>
      </div>
    </div>

    <!-- 搜尋篩選區域 -->
    <el-card class="filter-card" shadow="never">
      <el-form :model="filterForm" inline>
        <el-form-item label="品名">
          <el-input
            v-model="filterForm.name"
            placeholder="請輸入品名關鍵字"
            clearable
            style="width: 200px"
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="種類">
          <el-select
            v-model="filterForm.category"
            placeholder="請選擇種類"
            clearable
            style="width: 150px"
          >
            <el-option label="電子元件" value="electronic" />
            <el-option label="機械零件" value="mechanical" />
            <el-option label="材料" value="material" />
          </el-select>
        </el-form-item>
        <el-form-item label="型號">
          <el-input
            v-model="filterForm.model"
            placeholder="請輸入型號"
            clearable
            style="width: 150px"
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="位置">
          <el-input
            v-model="filterForm.location"
            placeholder="請輸入位置"
            clearable
            style="width: 120px"
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="庫存狀態">
          <el-select
            v-model="filterForm.stockStatus"
            placeholder="庫存狀態"
            clearable
            style="width: 120px"
          >
            <el-option label="有庫存" value="available" />
            <el-option label="庫存不足" value="low" />
            <el-option label="缺貨" value="empty" />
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

    <!-- 即時庫存狀態 -->
    <el-card class="status-card" shadow="never">
      <div class="status-info">
        <el-icon class="status-icon"><RefreshRight /></el-icon>
        <span>即時庫存同步：最後更新 {{ lastUpdateTime }}</span>
        <el-button type="text" @click="refreshData">
          <el-icon><Refresh /></el-icon>
          手動刷新
        </el-button>
      </div>
    </el-card>

    <!-- 庫存清單 -->
    <el-card class="table-card" shadow="never">
      <el-table
        ref="tableRef"
        :data="inventoryList"
        style="width: 100%"
        stripe
        border
        :loading="loading"
        @selection-change="handleSelectionChange"
      >
        <el-table-column
          type="selection"
          width="55"
          :selectable="isSelectable"
        />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="category" label="種類" width="100">
          <template #default="{ row }">
            <el-tag
              :type="getCategoryTagType(row.category)"
              size="small"
            >
              {{ getCategoryName(row.category) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="品名" min-width="150" />
        <el-table-column prop="model" label="型號" width="120" />
        <el-table-column prop="quantity" label="可用數量" width="120" align="center">
          <template #default="{ row }">
            <span :class="getQuantityClass(row.quantity)">
              {{ row.quantity }}
            </span>
            <el-tooltip
              v-if="row.reservedQuantity > 0"
              :content="`已預約：${row.reservedQuantity}`"
              placement="top"
            >
              <el-icon class="reserved-icon"><Clock /></el-icon>
            </el-tooltip>
          </template>
        </el-table-column>
        <el-table-column prop="location" label="擺放位置" width="120" />
        <el-table-column prop="description" label="備註" min-width="150" show-overflow-tooltip />
        <el-table-column label="快速預約" width="120" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              :disabled="row.quantity === 0"
              @click="quickReservation(row)"
            >
              預約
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

    <!-- 預約對話框 -->
    <ReservationForm
      v-model:visible="showReservationDialog"
      :items="selectedItems"
      @submit="handleReservationSubmit"
    />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useInventoryStore } from '../stores/inventory'
import ReservationForm from '../components/ReservationForm.vue'

// Store
const inventoryStore = useInventoryStore()

// 響應式資料
const loading = ref(false)
const inventoryList = ref([])
const selectedItems = ref([])
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)
const showReservationDialog = ref(false)
const lastUpdateTime = ref(new Date().toLocaleTimeString())
const tableRef = ref()

// SSE連接
let eventSource = null

const filterForm = reactive({
  name: '',
  category: '',
  model: '',
  location: '',
  stockStatus: ''
})

// 模擬資料
const mockInventoryData = [
  {
    id: 1,
    category: 'electronic',
    name: '電阻器',
    model: 'R001',
    quantity: 150,
    reservedQuantity: 20,
    location: 'A1-01',
    description: '10Ω精密電阻器',
    lastUpdated: new Date('2024-01-15')
  },
  {
    id: 2,
    category: 'mechanical',
    name: '螺絲',
    model: 'M4x20',
    quantity: 0,
    reservedQuantity: 0,
    location: 'B2-05',
    description: '不鏽鋼十字螺絲',
    lastUpdated: new Date('2024-01-14')
  },
  {
    id: 3,
    category: 'material',
    name: '銅線',
    model: 'CW-2.5',
    quantity: 5,
    reservedQuantity: 0,
    location: 'C3-10',
    description: '2.5mm²銅導線',
    lastUpdated: new Date('2024-01-13')
  },
  {
    id: 4,
    category: 'electronic',
    name: '電容器',
    model: 'C100',
    quantity: 200,
    reservedQuantity: 50,
    location: 'A2-03',
    description: '100μF電解電容',
    lastUpdated: new Date('2024-01-16')
  }
]

// 方法
const loadInventoryData = () => {
  loading.value = true
  setTimeout(() => {
    let filteredData = [...mockInventoryData]
    
    // 應用篩選
    if (filterForm.name) {
      filteredData = filteredData.filter(item => 
        item.name.includes(filterForm.name)
      )
    }
    
    if (filterForm.category) {
      filteredData = filteredData.filter(item => 
        item.category === filterForm.category
      )
    }
    
    if (filterForm.model) {
      filteredData = filteredData.filter(item => 
        item.model.includes(filterForm.model)
      )
    }
    
    if (filterForm.location) {
      filteredData = filteredData.filter(item => 
        item.location.includes(filterForm.location)
      )
    }
    
    if (filterForm.stockStatus) {
      filteredData = filteredData.filter(item => {
        if (filterForm.stockStatus === 'available') return item.quantity > 10
        if (filterForm.stockStatus === 'low') return item.quantity > 0 && item.quantity <= 10
        if (filterForm.stockStatus === 'empty') return item.quantity === 0
        return true
      })
    }
    
    inventoryList.value = filteredData
    total.value = filteredData.length
    loading.value = false
  }, 500)
}

const handleSearch = () => {
  currentPage.value = 1
  loadInventoryData()
}

const resetFilter = () => {
  Object.keys(filterForm).forEach(key => {
    filterForm[key] = ''
  })
  currentPage.value = 1
  loadInventoryData()
}

const refreshData = () => {
  lastUpdateTime.value = new Date().toLocaleTimeString()
  loadInventoryData()
  ElMessage.success('庫存資料已刷新')
}

const handleSelectionChange = (selection) => {
  selectedItems.value = selection
}

const isSelectable = (row) => {
  return row.quantity > 0
}

const quickReservation = (item) => {
  selectedItems.value = [item]
  showReservationDialog.value = true
}

const handleReservationSubmit = (reservationData) => {
  // TODO: 實際API調用
  ElMessage.success('預約提交成功！')
  showReservationDialog.value = false
  selectedItems.value = []
  if (tableRef.value) {
    tableRef.value.clearSelection()
  }
  loadInventoryData()
}

const handleSizeChange = (size) => {
  pageSize.value = size
  loadInventoryData()
}

const handleCurrentChange = (page) => {
  currentPage.value = page
  loadInventoryData()
}

// 輔助方法
const getCategoryTagType = (category) => {
  const types = {
    electronic: 'primary',
    mechanical: 'success',
    material: 'warning'
  }
  return types[category] || 'info'
}

const getCategoryName = (category) => {
  const names = {
    electronic: '電子元件',
    mechanical: '機械零件',
    material: '材料'
  }
  return names[category] || category
}

const getQuantityClass = (quantity) => {
  if (quantity === 0) return 'quantity-zero'
  if (quantity < 10) return 'quantity-low'
  return 'quantity-normal'
}

// SSE連接設定
const setupSSE = () => {
  // TODO: 實際SSE連接
  // eventSource = new EventSource('/api/sse/inventory-updates')
  // eventSource.onmessage = (event) => {
  //   const data = JSON.parse(event.data)
  //   updateInventoryData(data)
  //   lastUpdateTime.value = new Date().toLocaleTimeString()
  // }
  
  // 模擬即時更新
  const interval = setInterval(() => {
    if (Math.random() > 0.8) { // 20%機率更新
      lastUpdateTime.value = new Date().toLocaleTimeString()
    }
  }, 5000)
  
  return () => clearInterval(interval)
}

// 生命週期
onMounted(() => {
  loadInventoryData()
  const cleanup = setupSSE()
  
  onUnmounted(() => {
    cleanup()
    if (eventSource) {
      eventSource.close()
    }
  })
})
</script>

<style scoped>
.search-view {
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
  margin-bottom: 15px;
}

.filter-card :deep(.el-card__body) {
  padding: 15px 20px;
}

.status-card {
  margin-bottom: 15px;
}

.status-card :deep(.el-card__body) {
  padding: 10px 20px;
}

.status-info {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #909399;
  font-size: 0.9rem;
}

.status-icon {
  color: #67c23a;
}

.table-card :deep(.el-card__body) {
  padding: 0;
}

.pagination-container {
  padding: 20px;
  text-align: right;
  border-top: 1px solid #ebeef5;
}

.reserved-icon {
  margin-left: 5px;
  color: #e6a23c;
}

/* 庫存數量樣式 */
.quantity-zero {
  color: #f56c6c;
  font-weight: bold;
}

.quantity-low {
  color: #e6a23c;
  font-weight: bold;
}

.quantity-normal {
  color: #67c23a;
  font-weight: bold;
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

:deep(.el-table__body tr:hover > td) {
  background-color: #f0f9ff !important;
}

:deep(.el-table__body tr.el-table__row--selected > td) {
  background-color: #e6f7ff !important;
}
</style>