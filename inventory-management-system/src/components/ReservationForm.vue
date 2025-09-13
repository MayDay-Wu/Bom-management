<template>
  <el-dialog
    v-model="dialogVisible"
    title="庫存預約"
    width="700px"
    :close-on-click-modal="false"
  >
    <div class="reservation-form">
      <!-- 預約項目列表 -->
      <div class="items-section">
        <h4>預約項目</h4>
        <el-table :data="items" border size="small">
          <el-table-column prop="name" label="品名" width="150" />
          <el-table-column prop="model" label="型號" width="100" />
          <el-table-column prop="quantity" label="可用數量" width="100" align="center">
            <template #default="{ row }">
              <span :class="getQuantityClass(row.quantity)">
                {{ row.quantity }}
              </span>
            </template>
          </el-table-column>
          <el-table-column label="預約數量" width="120" align="center">
            <template #default="{ row, $index }">
              <el-input-number
                v-model="reservationQuantities[$index]"
                :min="1"
                :max="row.quantity"
                size="small"
                style="width: 100px"
                @change="updateTotalQuantity"
              />
            </template>
          </el-table-column>
          <el-table-column prop="location" label="位置" width="100" />
          <el-table-column prop="description" label="備註" min-width="120" show-overflow-tooltip />
        </el-table>
      </div>

      <!-- 預約資訊表單 -->
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
        class="reservation-info"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="專案名稱" prop="projectName">
              <el-input
                v-model="form.projectName"
                placeholder="請輸入專案名稱"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="專案編號" prop="projectCode">
              <el-input
                v-model="form.projectCode"
                placeholder="請輸入專案編號（選填）"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="預計使用日期" prop="expectedDate">
              <el-date-picker
                v-model="form.expectedDate"
                type="date"
                placeholder="選擇預計使用日期"
                style="width: 100%"
                :disabled-date="disabledDate"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="優先級" prop="priority">
              <el-select
                v-model="form.priority"
                placeholder="選擇優先級"
                style="width: 100%"
              >
                <el-option label="高" value="high">
                  <div class="priority-option">
                    <el-tag type="danger" size="small">高</el-tag>
                    <span>緊急專案</span>
                  </div>
                </el-option>
                <el-option label="中" value="medium">
                  <div class="priority-option">
                    <el-tag type="warning" size="small">中</el-tag>
                    <span>一般專案</span>
                  </div>
                </el-option>
                <el-option label="低" value="low">
                  <div class="priority-option">
                    <el-tag type="info" size="small">低</el-tag>
                    <span>非緊急專案</span>
                  </div>
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="用途描述" prop="purpose">
          <el-input
            v-model="form.purpose"
            type="textarea"
            :rows="3"
            placeholder="請描述零件用途和專案需求..."
          />
        </el-form-item>

        <el-form-item label="備註">
          <el-input
            v-model="form.notes"
            type="textarea"
            :rows="2"
            placeholder="其他備註資訊（選填）"
          />
        </el-form-item>
      </el-form>

      <!-- 預約摘要 -->
      <div class="reservation-summary">
        <el-alert
          :title="summaryText"
          type="info"
          :closable="false"
          show-icon
        >
          <template #default>
            <p>{{ summaryText }}</p>
            <p class="summary-note">
              <el-icon><InfoFilled /></el-icon>
              預約提交後將立即從可用庫存中扣除，請確認數量無誤
            </p>
          </template>
        </el-alert>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleCancel">取消</el-button>
        <el-button
          type="primary"
          :loading="submitting"
          :disabled="!canSubmit"
          @click="handleSubmit"
        >
          提交預約
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { useUserStore } from '../stores/user'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  items: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['update:visible', 'submit'])

const userStore = useUserStore()
const formRef = ref()
const submitting = ref(false)
const reservationQuantities = ref([])

const dialogVisible = computed({
  get: () => props.visible,
  set: (value) => emit('update:visible', value)
})

const form = reactive({
  projectName: '',
  projectCode: '',
  expectedDate: '',
  priority: 'medium',
  purpose: '',
  notes: ''
})

const rules = {
  projectName: [
    { required: true, message: '請輸入專案名稱', trigger: 'blur' },
    { min: 2, max: 50, message: '專案名稱長度在2到50個字符', trigger: 'blur' }
  ],
  expectedDate: [
    { required: true, message: '請選擇預計使用日期', trigger: 'change' }
  ],
  priority: [
    { required: true, message: '請選擇優先級', trigger: 'change' }
  ],
  purpose: [
    { required: true, message: '請描述零件用途', trigger: 'blur' },
    { min: 10, max: 200, message: '用途描述長度在10到200個字符', trigger: 'blur' }
  ]
}

// 計算屬性
const totalQuantity = computed(() => {
  return reservationQuantities.value.reduce((sum, qty) => sum + (qty || 0), 0)
})

const summaryText = computed(() => {
  const itemCount = props.items.length
  return `共預約 ${itemCount} 項零件，總數量：${totalQuantity.value} 個`
})

const canSubmit = computed(() => {
  return totalQuantity.value > 0 && form.projectName && form.expectedDate && form.purpose
})

// 監聽項目變化
watch(() => props.items, (newItems) => {
  if (newItems && newItems.length > 0) {
    reservationQuantities.value = newItems.map(() => 1)
  }
}, { immediate: true })

// 方法
const updateTotalQuantity = () => {
  // 觸發計算屬性重新計算
}

const disabledDate = (time) => {
  // 不允許選擇過去的日期
  return time.getTime() < Date.now() - 24 * 60 * 60 * 1000
}

const getQuantityClass = (quantity) => {
  if (quantity === 0) return 'quantity-zero'
  if (quantity < 10) return 'quantity-low'
  return 'quantity-normal'
}

const resetForm = () => {
  Object.assign(form, {
    projectName: '',
    projectCode: '',
    expectedDate: '',
    priority: 'medium',
    purpose: '',
    notes: ''
  })
  reservationQuantities.value = []
  if (formRef.value) {
    formRef.value.clearValidate()
  }
}

const handleCancel = () => {
  dialogVisible.value = false
  resetForm()
}

const handleSubmit = async () => {
  if (!formRef.value) return

  try {
    const valid = await formRef.value.validate()
    if (!valid) return

    if (totalQuantity.value === 0) {
      ElMessage.error('請至少預約一個項目')
      return
    }

    submitting.value = true

    // 準備提交資料
    const reservationData = {
      ...form,
      items: props.items.map((item, index) => ({
        id: item.id,
        name: item.name,
        model: item.model,
        requestedQuantity: reservationQuantities.value[index] || 0,
        availableQuantity: item.quantity,
        location: item.location
      })).filter(item => item.requestedQuantity > 0),
      totalQuantity: totalQuantity.value,
      status: 'pending',
      requestedBy: userStore.user?.name || '未知用戶',
      requestedAt: new Date(),
      userId: userStore.user?.id
    }

    // 觸發提交事件
    emit('submit', reservationData)
    
    resetForm()
  } catch (error) {
    ElMessage.error('表單驗證失敗')
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.reservation-form {
  max-height: 600px;
  overflow-y: auto;
}

.items-section {
  margin-bottom: 25px;
}

.items-section h4 {
  margin: 0 0 15px 0;
  color: #2c3e50;
  font-weight: 600;
}

.reservation-info {
  margin: 25px 0;
  padding-top: 20px;
  border-top: 1px solid #ebeef5;
}

.reservation-summary {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #ebeef5;
}

.summary-note {
  margin: 10px 0 0 0;
  font-size: 0.9rem;
  color: #909399;
  display: flex;
  align-items: center;
  gap: 5px;
}

.priority-option {
  display: flex;
  align-items: center;
  gap: 10px;
}

.dialog-footer {
  text-align: right;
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
:deep(.el-dialog__header) {
  background-color: #f8f9fa;
  border-bottom: 1px solid #ebeef5;
}

:deep(.el-dialog__title) {
  color: #2c3e50;
  font-weight: 600;
}

:deep(.el-form-item__label) {
  color: #2c3e50;
  font-weight: 500;
}

:deep(.el-table th) {
  background-color: #f8f9fa;
  color: #2c3e50;
  font-weight: 600;
}

:deep(.el-input__wrapper) {
  border-radius: 4px;
}

:deep(.el-select .el-input__wrapper) {
  border-radius: 4px;
}

:deep(.el-button) {
  border-radius: 4px;
  font-weight: 500;
}

:deep(.el-alert) {
  border-radius: 6px;
}
</style>