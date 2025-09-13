<template>
  <div class="inventory-view">
    <div class="page-header">
      <h2 class="page-title">庫存管理</h2>
      <div class="page-actions">
        <el-button
          type="primary"
          @click="showAddDialog = true"
        >
          <el-icon><Plus /></el-icon>
          新增庫存
        </el-button>
        <el-button
          type="success"
          @click="showUploadDialog = true"
        >
          <el-icon><Upload /></el-icon>
          Excel批量上傳
        </el-button>
      </div>
    </div>

    <!-- 搜尋篩選區域 -->
    <el-card class="filter-card" shadow="never">
      <el-form :model="filterForm" inline>
        <el-form-item label="品名">
          <el-input
            v-model="filterForm.name"
            placeholder="請輸入品名"
            clearable
            style="width: 200px"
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
        <el-form-item label="位置">
          <el-input
            v-model="filterForm.location"
            placeholder="請輸入位置"
            clearable
            style="width: 150px"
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

    <!-- 庫存清單 -->
    <el-card class="table-card" shadow="never">
      <el-table
        :data="inventoryStore.inventoryList"
        style="width: 100%"
        stripe
        border
        :loading="inventoryStore.loading"
      >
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
        <el-table-column prop="quantity" label="庫存數量" width="100" align="center">
          <template #default="{ row }">
            <span :class="getQuantityClass(row.quantity)">
              {{ row.quantity }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="location" label="擺放位置" width="120" />
        <el-table-column prop="lastUpdated" label="最後更新" width="180">
          <template #default="{ row }">
            {{ formatDate(row.lastUpdated) }}
          </template>
        </el-table-column>
        <el-table-column prop="updatedBy" label="更新人員" width="100" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              @click="editItem(row)"
            >
              編輯
            </el-button>
            <el-button
              type="danger"
              size="small"
              @click="deleteItem(row)"
            >
              刪除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分頁 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="inventoryStore.pagination.currentPage"
          v-model:page-size="inventoryStore.pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="inventoryStore.pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 新增/編輯對話框 -->
    <InventoryForm
      v-model:visible="showAddDialog"
      :form-data="currentItem"
      @submit="handleSubmit"
    />

    <!-- Excel上傳對話框 -->
    <ExcelUpload
      v-model:visible="showUploadDialog"
      @success="handleUploadSuccess"
    />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useInventoryStore } from '../stores/inventory'
import InventoryForm from '../components/InventoryForm.vue'
import ExcelUpload from '../components/ExcelUpload.vue'

// Store
const inventoryStore = useInventoryStore()

// 響應式資料
const showAddDialog = ref(false)
const showUploadDialog = ref(false)
const currentItem = ref(null)

const filterForm = reactive({
  name: '',
  category: '',
  location: ''
})

// 模擬資料
const mockInventoryData = [
  {
    id: 1,
    category: 'electronic',
    name: '電阻器',
    model: 'R001',
    quantity: 150,
    location: 'A1-01',
    lastUpdated: new Date('2024-01-15'),
    updatedBy: '張三'
  },
  {
    id: 2,
    category: 'mechanical',
    name: '螺絲',
    model: 'M4x20',
    quantity: 0,
    location: 'B2-05',
    lastUpdated: new Date('2024-01-14'),
    updatedBy: '李四'
  },
  {
    id: 3,
    category: 'material',
    name: '銅線',
    model: 'CW-2.5',
    quantity: 25,
    location: 'C3-10',
    lastUpdated: new Date('2024-01-13'),
    updatedBy: '王五'
  }
]

// 方法
const loadInventoryData = async () => {
  const result = await inventoryStore.fetchInventory(
    filterForm,
    inventoryStore.pagination.currentPage,
    inventoryStore.pagination.pageSize
  )
  
  if (!result.success) {
    ElMessage.error(result.error || '載入資料失敗')
  }
}

const handleSearch = () => {
  loadInventoryData()
}

const resetFilter = () => {
  filterForm.name = ''
  filterForm.category = ''
  filterForm.location = ''
  loadInventoryData()
}

const editItem = (item) => {
  currentItem.value = { ...item }
  showAddDialog.value = true
}

const deleteItem = async (item) => {
  try {
    await ElMessageBox.confirm(
      `確定要刪除 "${item.name}" 嗎？`,
      '確認刪除',
      {
        confirmButtonText: '確定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    // TODO: 實際API調用
    ElMessage.success('刪除成功')
    loadInventoryData()
  } catch {
    // 使用者取消
  }
}

const handleSubmit = (formData) => {
  // TODO: 實際API調用
  ElMessage.success(currentItem.value ? '更新成功' : '新增成功')
  showAddDialog.value = false
  currentItem.value = null
  loadInventoryData()
}

const handleUploadSuccess = () => {
  ElMessage.success('Excel上傳成功')
  showUploadDialog.value = false
  loadInventoryData()
}

const handleSizeChange = (size) => {
  inventoryStore.pagination.pageSize = size
  inventoryStore.pagination.currentPage = 1
  loadInventoryData()
}

const handleCurrentChange = (page) => {
  inventoryStore.pagination.currentPage = page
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

const formatDate = (date) => {
  return new Date(date).toLocaleString('zh-TW')
}

// 生命週期
onMounted(() => {
  loadInventoryData()
})
</script>

<style scoped>
.inventory-view {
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
</style>