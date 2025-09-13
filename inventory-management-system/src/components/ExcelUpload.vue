<template>
  <el-dialog
    v-model="dialogVisible"
    title="Excel批量上傳"
    width="700px"
    :close-on-click-modal="false"
  >
    <div class="upload-container">
      <!-- 上傳說明 -->
      <el-alert
        title="上傳說明"
        type="info"
        :closable="false"
        show-icon
      >
        <template #default>
          <p>請按照以下格式準備Excel檔案：</p>
          <ul>
            <li>欄位順序：種類、品名、型號、庫存數量、擺放位置、備註</li>
            <li>種類只能填入：電子元件、機械零件、材料</li>
            <li>庫存數量必須為數字</li>
            <li>第一行為標題行，資料從第二行開始</li>
          </ul>
        </template>
      </el-alert>

      <!-- 下載範本 -->
      <div class="template-section">
        <el-button
          type="success"
          plain
          @click="downloadTemplate"
        >
          <el-icon><Download /></el-icon>
          下載Excel範本
        </el-button>
      </div>

      <!-- 檔案上傳 -->
      <el-upload
        ref="uploadRef"
        class="upload-area"
        drag
        :auto-upload="false"
        :on-change="handleFileChange"
        :before-upload="beforeUpload"
        accept=".xlsx,.xls"
        :limit="1"
      >
        <el-icon class="el-icon--upload"><upload-filled /></el-icon>
        <div class="el-upload__text">
          將Excel檔案拖拽到此處，或<em>點擊上傳</em>
        </div>
        <template #tip>
          <div class="el-upload__tip">
            只能上傳.xlsx/.xls檔案，且檔案大小不超過5MB
          </div>
        </template>
      </el-upload>

      <!-- 檔案預覽 -->
      <div v-if="parsedData.length > 0" class="preview-section">
        <h4>資料預覽（前10筆）</h4>
        <el-table
          :data="parsedData.slice(0, 10)"
          border
          size="small"
          style="width: 100%"
        >
          <el-table-column prop="category" label="種類" width="100" />
          <el-table-column prop="name" label="品名" width="120" />
          <el-table-column prop="model" label="型號" width="100" />
          <el-table-column prop="quantity" label="數量" width="80" />
          <el-table-column prop="location" label="位置" width="100" />
          <el-table-column prop="description" label="備註" />
        </el-table>
        
        <div class="preview-info">
          <p>共解析到 <strong>{{ parsedData.length }}</strong> 筆資料</p>
          <p v-if="errors.length > 0" class="error-info">
            發現 <strong>{{ errors.length }}</strong> 個錯誤，請檢查檔案格式
          </p>
        </div>

        <!-- 錯誤資訊 -->
        <div v-if="errors.length > 0" class="error-section">
          <h5>錯誤詳情：</h5>
          <ul class="error-list">
            <li v-for="(error, index) in errors" :key="index" class="error-item">
              第{{ error.row }}行：{{ error.message }}
            </li>
          </ul>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleCancel">取消</el-button>
        <el-button
          type="primary"
          :loading="uploading"
          :disabled="parsedData.length === 0 || errors.length > 0"
          @click="handleUpload"
        >
          確認上傳
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import * as XLSX from 'xlsx'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:visible', 'success'])

const uploadRef = ref()
const uploading = ref(false)
const parsedData = ref([])
const errors = ref([])

const dialogVisible = computed({
  get: () => props.visible,
  set: (value) => emit('update:visible', value)
})

// 下載範本
const downloadTemplate = () => {
  const templateData = [
    ['種類', '品名', '型號', '庫存數量', '擺放位置', '備註'],
    ['電子元件', '電阻器', 'R001', 100, 'A1-01', '10Ω電阻器'],
    ['機械零件', '螺絲', 'M4x20', 500, 'B2-05', '不鏽鋼材質'],
    ['材料', '銅線', 'CW-2.5', 200, 'C3-10', '2.5mm銅導線']
  ]

  const ws = XLSX.utils.aoa_to_sheet(templateData)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, '庫存範本')
  
  XLSX.writeFile(wb, '庫存管理_上傳範本.xlsx')
  ElMessage.success('範本下載成功')
}

// 檔案上傳前檢查
const beforeUpload = (file) => {
  const isExcel = file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
                  file.type === 'application/vnd.ms-excel'
  const isLt5M = file.size / 1024 / 1024 < 5

  if (!isExcel) {
    ElMessage.error('只能上傳Excel格式的檔案！')
    return false
  }
  if (!isLt5M) {
    ElMessage.error('檔案大小不能超過5MB！')
    return false
  }
  return true
}

// 檔案變化處理
const handleFileChange = (file) => {
  if (file.status === 'ready') {
    parseExcelFile(file.raw)
  }
}

// 解析Excel檔案
const parseExcelFile = (file) => {
  const reader = new FileReader()
  reader.onload = (e) => {
    try {
      const data = e.target.result
      const workbook = XLSX.read(data, { type: 'binary' })
      const sheetName = workbook.SheetNames[0]
      const worksheet = workbook.Sheets[sheetName]
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 })

      validateAndParseData(jsonData)
    } catch (error) {
      ElMessage.error('檔案解析失敗：' + error.message)
    }
  }
  reader.readAsBinaryString(file)
}

// 驗證並解析資料
const validateAndParseData = (rawData) => {
  parsedData.value = []
  errors.value = []

  if (rawData.length < 2) {
    errors.value.push({ row: 1, message: '檔案至少需要包含標題行和一行資料' })
    return
  }

  // 跳過標題行
  for (let i = 1; i < rawData.length; i++) {
    const row = rawData[i]
    const rowNumber = i + 1

    // 跳過空行
    if (!row || row.every(cell => !cell)) continue

    const item = {
      category: mapCategory(row[0]),
      name: row[1],
      model: row[2],
      quantity: Number(row[3]),
      location: row[4],
      description: row[5] || ''
    }

    // 驗證資料
    const rowErrors = validateItem(item, rowNumber)
    if (rowErrors.length > 0) {
      errors.value.push(...rowErrors)
    } else {
      parsedData.value.push(item)
    }
  }
}

// 種類對應
const mapCategory = (categoryName) => {
  const categoryMap = {
    '電子元件': 'electronic',
    '機械零件': 'mechanical',
    '材料': 'material'
  }
  return categoryMap[categoryName] || categoryName
}

// 驗證單行資料
const validateItem = (item, rowNumber) => {
  const errors = []

  if (!item.category || !['electronic', 'mechanical', 'material'].includes(item.category)) {
    errors.push({ row: rowNumber, message: '種類必須是：電子元件、機械零件、材料 其中之一' })
  }

  if (!item.name || typeof item.name !== 'string') {
    errors.push({ row: rowNumber, message: '品名不能為空' })
  }

  if (!item.model || typeof item.model !== 'string') {
    errors.push({ row: rowNumber, message: '型號不能為空' })
  }

  if (isNaN(item.quantity) || item.quantity < 0) {
    errors.push({ row: rowNumber, message: '庫存數量必須是大於等於0的數字' })
  }

  if (!item.location || typeof item.location !== 'string') {
    errors.push({ row: rowNumber, message: '擺放位置不能為空' })
  }

  return errors
}

// 確認上傳
const handleUpload = async () => {
  if (parsedData.value.length === 0) {
    ElMessage.error('沒有有效的資料可以上傳')
    return
  }

  uploading.value = true
  try {
    // TODO: 實際API調用
    // await api.post('/inventory/bulk-upload', { items: parsedData.value })
    
    // 模擬上傳延遲
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    ElMessage.success(`成功上傳 ${parsedData.value.length} 筆資料`)
    emit('success')
    handleCancel()
  } catch (error) {
    ElMessage.error('上傳失敗：' + error.message)
  } finally {
    uploading.value = false
  }
}

// 取消上傳
const handleCancel = () => {
  dialogVisible.value = false
  parsedData.value = []
  errors.value = []
  if (uploadRef.value) {
    uploadRef.value.clearFiles()
  }
}
</script>

<style scoped>
.upload-container {
  max-height: 500px;
  overflow-y: auto;
}

.template-section {
  margin: 15px 0;
  text-align: center;
}

.upload-area {
  margin: 20px 0;
}

.preview-section {
  margin-top: 20px;
  border-top: 1px solid #ebeef5;
  padding-top: 20px;
}

.preview-section h4 {
  margin: 0 0 15px 0;
  color: #2c3e50;
}

.preview-info {
  margin-top: 10px;
  padding: 10px;
  background-color: #f8f9fa;
  border-radius: 4px;
}

.preview-info p {
  margin: 5px 0;
}

.error-info {
  color: #f56c6c;
}

.error-section {
  margin-top: 15px;
  padding: 15px;
  background-color: #fef0f0;
  border: 1px solid #fbc4c4;
  border-radius: 4px;
}

.error-section h5 {
  margin: 0 0 10px 0;
  color: #f56c6c;
}

.error-list {
  margin: 0;
  padding-left: 20px;
}

.error-item {
  color: #f56c6c;
  margin-bottom: 5px;
}

.dialog-footer {
  text-align: right;
}

:deep(.el-upload-dragger) {
  border-radius: 6px;
}

:deep(.el-button) {
  border-radius: 4px;
  font-weight: 500;
}
</style>