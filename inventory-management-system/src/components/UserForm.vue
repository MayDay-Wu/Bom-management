<template>
  <el-dialog
    v-model="dialogVisible"
    :title="isEdit ? '編輯使用者' : '新增使用者'"
    width="600px"
    :close-on-click-modal="false"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="100px"
    >
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="姓名" prop="name">
            <el-input
              v-model="form.name"
              placeholder="請輸入姓名"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="電子郵件" prop="email">
            <el-input
              v-model="form.email"
              placeholder="請輸入電子郵件"
              type="email"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="角色" prop="role">
            <el-select
              v-model="form.role"
              placeholder="請選擇角色"
              style="width: 100%"
            >
              <el-option
                label="倉管人員"
                value="warehouse"
              >
                <div class="role-option">
                  <el-icon><Box /></el-icon>
                  <div>
                    <div>倉管人員</div>
                    <small>管理庫存、處理預約</small>
                  </div>
                </div>
              </el-option>
              <el-option
                label="工程師"
                value="engineer"
              >
                <div class="role-option">
                  <el-icon><Tools /></el-icon>
                  <div>
                    <div>工程師</div>
                    <small>查詢庫存、預約零件</small>
                  </div>
                </div>
              </el-option>
              <el-option
                label="管理員"
                value="admin"
              >
                <div class="role-option">
                  <el-icon><UserFilled /></el-icon>
                  <div>
                    <div>管理員</div>
                    <small>系統管理、使用者管理</small>
                  </div>
                </div>
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="部門" prop="department">
            <el-input
              v-model="form.department"
              placeholder="請輸入部門"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="手機號碼">
            <el-input
              v-model="form.phone"
              placeholder="請輸入手機號碼（選填）"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="狀態" prop="status">
            <el-radio-group v-model="form.status">
              <el-radio label="active">啟用</el-radio>
              <el-radio label="inactive">停用</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>

      <el-form-item v-if="!isEdit" label="初始密碼" prop="password">
        <el-input
          v-model="form.password"
          type="password"
          placeholder="請輸入初始密碼"
          show-password
        />
        <div class="password-hint">
          <el-icon><InfoFilled /></el-icon>
          密碼長度至少6位，建議包含字母和數字
        </div>
      </el-form-item>

      <el-form-item label="備註">
        <el-input
          v-model="form.notes"
          type="textarea"
          :rows="3"
          placeholder="使用者備註資訊（選填）"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleCancel">取消</el-button>
        <el-button
          type="primary"
          :loading="submitting"
          @click="handleSubmit"
        >
          {{ isEdit ? '更新' : '新增' }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  formData: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['update:visible', 'submit'])

const formRef = ref()
const submitting = ref(false)

const dialogVisible = computed({
  get: () => props.visible,
  set: (value) => emit('update:visible', value)
})

const isEdit = computed(() => props.formData && props.formData.id)

const form = reactive({
  name: '',
  email: '',
  role: '',
  department: '',
  phone: '',
  status: 'active',
  password: '',
  notes: ''
})

const rules = {
  name: [
    { required: true, message: '請輸入姓名', trigger: 'blur' },
    { min: 2, max: 20, message: '姓名長度在2到20個字符', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '請輸入電子郵件', trigger: 'blur' },
    { type: 'email', message: '請輸入正確的電子郵件格式', trigger: 'blur' }
  ],
  role: [
    { required: true, message: '請選擇角色', trigger: 'change' }
  ],
  department: [
    { required: true, message: '請輸入部門', trigger: 'blur' }
  ],
  status: [
    { required: true, message: '請選擇狀態', trigger: 'change' }
  ],
  password: [
    { 
      validator: (rule, value, callback) => {
        if (!isEdit.value) {
          if (!value) {
            callback(new Error('請輸入初始密碼'))
          } else if (value.length < 6) {
            callback(new Error('密碼長度不能少於6位'))
          } else {
            callback()
          }
        } else {
          callback()
        }
      }, 
      trigger: 'blur' 
    }
  ]
}

// 重置表單函數
const resetForm = () => {
  Object.assign(form, {
    name: '',
    email: '',
    role: '',
    department: '',
    phone: '',
    status: 'active',
    password: '',
    notes: ''
  })
  if (formRef.value) {
    formRef.value.clearValidate()
  }
}

// 監聽表單資料變化
watch(() => props.formData, (newData) => {
  if (newData) {
    Object.assign(form, {
      ...newData,
      password: '' // 編輯時不顯示密碼
    })
  } else {
    resetForm()
  }
}, { immediate: true })

const handleCancel = () => {
  dialogVisible.value = false
  resetForm()
}

const handleSubmit = async () => {
  if (!formRef.value) return

  try {
    const valid = await formRef.value.validate()
    if (!valid) return

    submitting.value = true

    // 準備提交資料
    const submitData = { ...form }
    
    // 如果是編輯模式且沒有輸入新密碼，則移除密碼欄位
    if (isEdit.value && !submitData.password) {
      delete submitData.password
    }

    if (isEdit.value) {
      submitData.id = props.formData.id
      submitData.updatedAt = new Date()
    } else {
      submitData.createdAt = new Date()
    }

    // 觸發提交事件
    emit('submit', submitData)
    
    resetForm()
  } catch (error) {
    ElMessage.error('表單驗證失敗')
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.role-option {
  display: flex;
  align-items: center;
  gap: 10px;
}

.role-option small {
  color: #909399;
  font-size: 0.8rem;
}

.password-hint {
  margin-top: 5px;
  font-size: 0.8rem;
  color: #909399;
  display: flex;
  align-items: center;
  gap: 5px;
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

:deep(.el-form-item__label) {
  color: #2c3e50;
  font-weight: 500;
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

:deep(.el-radio__label) {
  color: #2c3e50;
}
</style>