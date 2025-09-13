<template>
  <el-dialog
    v-model="dialogVisible"
    title="預約詳情"
    width="800px"
    :close-on-click-modal="false"
  >
    <div v-if="reservation" class="reservation-details">
      <!-- 基本資訊 -->
      <div class="section">
        <h3>基本資訊</h3>
        <el-descriptions :column="2" border>
          <el-descriptions-item label="預約編號">{{ reservation.id }}</el-descriptions-item>
          <el-descriptions-item label="專案名稱">{{ reservation.projectName }}</el-descriptions-item>
          <el-descriptions-item label="專案編號">{{ reservation.projectCode || '-' }}</el-descriptions-item>
          <el-descriptions-item label="預約人員">{{ reservation.requester }}</el-descriptions-item>
          <el-descriptions-item label="預約時間">
            {{ formatDate(reservation.requestedAt) }}
          </el-descriptions-item>
          <el-descriptions-item label="預計使用日期">
            {{ formatDate(reservation.expectedDate) }}
          </el-descriptions-item>
          <el-descriptions-item label="優先級">
            <el-tag :type="getPriorityTagType(reservation.priority)" size="small">
              {{ getPriorityName(reservation.priority) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="狀態">
            <el-tag :type="getStatusTagType(reservation.status)" size="small">
              {{ getStatusName(reservation.status) }}
            </el-tag>
          </el-descriptions-item>
        </el-descriptions>
      </div>

      <!-- 預約項目 -->
      <div class="section">
        <h3>預約項目</h3>
        <el-table :data="reservation.items" border>
          <el-table-column prop="name" label="品名" width="150" />
          <el-table-column prop="model" label="型號" width="120" />
          <el-table-column prop="requestedQuantity" label="預約數量" width="100" align="center">
            <template #default="{ row }">
              <strong>{{ row.requestedQuantity }}</strong>
            </template>
          </el-table-column>
          <el-table-column prop="availableQuantity" label="當時可用" width="100" align="center">
            <template #default="{ row }">
              {{ row.availableQuantity }}
            </template>
          </el-table-column>
          <el-table-column prop="location" label="位置" width="100" />
          <el-table-column label="狀態" width="100">
            <template #default="{ row }">
              <el-tag
                :type="getItemStatusType(row.status)"
                size="small"
              >
                {{ getItemStatusName(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
        
        <div class="items-summary">
          <p><strong>總預約數量：{{ reservation.totalQuantity }} 個</strong></p>
        </div>
      </div>

      <!-- 用途描述 -->
      <div class="section">
        <h3>用途描述</h3>
        <el-input
          :model-value="reservation.purpose"
          type="textarea"
          :rows="3"
          readonly
        />
      </div>

      <!-- 備註 -->
      <div v-if="reservation.notes" class="section">
        <h3>備註</h3>
        <el-input
          :model-value="reservation.notes"
          type="textarea"
          :rows="2"
          readonly
        />
      </div>

      <!-- 處理記錄 -->
      <div class="section">
        <h3>處理記錄</h3>
        <el-timeline>
          <el-timeline-item
            :timestamp="formatDate(reservation.requestedAt)"
            type="primary"
            icon="DocumentAdd"
          >
            <h4>提交預約</h4>
            <p>{{ reservation.requester }} 提交了預約申請</p>
          </el-timeline-item>
          
          <el-timeline-item
            v-if="reservation.approvedAt"
            :timestamp="formatDate(reservation.approvedAt)"
            type="success"
            icon="CircleCheck"
          >
            <h4>預約批准</h4>
            <p>{{ reservation.approvedBy }} 批准了此預約</p>
            <p v-if="reservation.approveNotes" class="approve-notes">
              備註：{{ reservation.approveNotes }}
            </p>
          </el-timeline-item>
          
          <el-timeline-item
            v-if="reservation.completedAt"
            :timestamp="formatDate(reservation.completedAt)"
            type="success"
            icon="Select"
          >
            <h4>預約完成</h4>
            <p>{{ reservation.completedBy }} 標記預約為已完成</p>
          </el-timeline-item>
          
          <el-timeline-item
            v-if="reservation.rejectedAt"
            :timestamp="formatDate(reservation.rejectedAt)"
            type="danger"
            icon="CircleClose"
          >
            <h4>預約被拒絕</h4>
            <p>{{ reservation.rejectedBy }} 拒絕了此預約</p>
            <p v-if="reservation.rejectReason" class="reject-reason">
              拒絕原因：{{ reservation.rejectReason }}
            </p>
          </el-timeline-item>
        </el-timeline>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">關閉</el-button>
        <template v-if="canOperate">
          <el-button
            v-if="reservation?.status === 'pending'"
            type="success"
            @click="$emit('approve', reservation)"
          >
            批准預約
          </el-button>
          <el-button
            v-if="reservation?.status === 'pending'"
            type="danger"
            @click="$emit('reject', reservation)"
          >
            拒絕預約
          </el-button>
          <el-button
            v-if="reservation?.status === 'approved'"
            type="warning"
            @click="$emit('complete', reservation)"
          >
            標記完成
          </el-button>
        </template>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed } from 'vue'
import { useUserStore } from '../stores/user'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  reservation: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['update:visible', 'approve', 'reject', 'complete'])

const userStore = useUserStore()

const dialogVisible = computed({
  get: () => props.visible,
  set: (value) => emit('update:visible', value)
})

const canOperate = computed(() => {
  return userStore.hasRole(['warehouse', 'admin']) && props.reservation
})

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

const getItemStatusType = (status) => {
  const types = {
    pending: 'warning',
    allocated: 'success',
    delivered: 'primary'
  }
  return types[status] || 'info'
}

const getItemStatusName = (status) => {
  const names = {
    pending: '待分配',
    allocated: '已分配',
    delivered: '已發放'
  }
  return names[status] || status
}

const formatDate = (date) => {
  if (!date) return '-'
  return new Date(date).toLocaleString('zh-TW')
}
</script>

<style scoped>
.reservation-details {
  max-height: 600px;
  overflow-y: auto;
}

.section {
  margin-bottom: 25px;
}

.section h3 {
  margin: 0 0 15px 0;
  color: #2c3e50;
  font-weight: 600;
  font-size: 1.1rem;
  border-bottom: 2px solid #3498db;
  padding-bottom: 8px;
}

.items-summary {
  margin-top: 15px;
  padding: 10px;
  background-color: #f8f9fa;
  border-radius: 4px;
  border-left: 4px solid #3498db;
}

.items-summary p {
  margin: 0;
  color: #2c3e50;
}

.approve-notes,
.reject-reason {
  margin-top: 8px;
  padding: 8px;
  background-color: #f8f9fa;
  border-radius: 4px;
  font-size: 0.9rem;
  color: #2c3e50;
}

.reject-reason {
  background-color: #fef0f0;
  color: #f56c6c;
}

.dialog-footer {
  text-align: right;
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

:deep(.el-descriptions__label) {
  background-color: #f8f9fa;
  color: #2c3e50;
  font-weight: 500;
}

:deep(.el-table th) {
  background-color: #f8f9fa;
  color: #2c3e50;
  font-weight: 600;
}

:deep(.el-timeline-item__content h4) {
  margin: 0 0 5px 0;
  color: #2c3e50;
  font-weight: 600;
}

:deep(.el-timeline-item__content p) {
  margin: 0;
  color: #7f8c8d;
  font-size: 0.9rem;
}

:deep(.el-button) {
  border-radius: 4px;
  font-weight: 500;
}

:deep(.el-input__wrapper) {
  border-radius: 4px;
}
</style>