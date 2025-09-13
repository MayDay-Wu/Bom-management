<template>
  <el-dialog
    v-model="dialogVisible"
    :title="isEdit ? '編輯庫存' : '新增庫存'"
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
          <el-form-item label="種類" prop="category">
            <el-select
              v-model="form.category"
              placeholder="請選擇種類"
              style="width: 100%"
            >
              <el-option label="電子元件" value="electronic" />
              <el-option label="機械零件" value="mechanical" />
              <el-option label="材料" value="material" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="品名" prop="name">
            <el-input
              v-model="form.name"
              placeholder="請輸入品名"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="型號" prop="model">
            <el-input
              v-model="form.model"
              placeholder="請輸入型號"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="庫存數量" prop="quantity">
            <el-input-number
              v-model="form.quantity"
              :min="0"
              :max="99999"
              style="width: 100%"
              placeholder="請輸入數量"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <el-form-item label="擺放位置" prop="location">
        <el-input
          v-model="form.location"
          placeholder="請輸入擺放位置，如：A1-01"
        />
      </el-form-item>

      <el-form-item label="備註">
        <el-input
          v-model="form.description"
          type="textarea"
          :rows="3"
          placeholder="選填：產品描述或其他備註"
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
  category: '',
  name: '',
  model: '',
  quantity: 0,
  location: '',
  description: ''
})

const rules = {
  category: [
    { required: true, message: '請選擇種類', trigger: 'change' }
  ],
  name: [
    { required: true, message: '請輸入品名', trigger: 'blur' },
    { min: 2, max: 50, message: '品名長度在2到50個字符', trigger: 'blur' }
  ],
  model: [
    { required: true, message: '請輸入型號', trigger: 'blur' }
  ],
  quantity: [
    { required: true, message: '請輸入庫存數量', trigger: 'blur' },
    { type: 'number', min: 0, message: '庫存數量不能小於0', trigger: 'blur' }
  ],
  location: [
    { required: true, message: '請輸入擺放位置', trigger: 'blur' }
  ]
}

// 重置表單函數
const resetForm = () => {
  Object.assign(form, {
    category: '',
    name: '',
    model: '',
    quantity: 0,
    location: '',
    description: ''
  })
  if (formRef.value) {
    formRef.value.clearValidate()
  }
}

// 監聽表單資料變化
watch(() => props.formData, (newData) => {
  if (newData) {
    Object.assign(form, newData)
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
    const submitData = {
      ...form,
      lastUpdated: new Date(),
      updatedBy: '當前使用者' // TODO: 從使用者狀態獲取
    }

    if (isEdit.value) {
      submitData.id = props.formData.id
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
.dialog-footer {
  text-align: right;
}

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
</style>