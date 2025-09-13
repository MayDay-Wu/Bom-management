import { defineStore } from 'pinia'
import { ref, reactive } from 'vue'

export const useInventoryStore = defineStore('inventory', () => {
  const inventoryList = ref([])
  const loading = ref(false)
  const pagination = reactive({
    currentPage: 1,
    pageSize: 10,
    total: 0
  })

  // 模擬庫存資料
  const mockInventoryData = [
    {
      id: 1,
      name: 'Arduino Uno R3',
      category: 'electronic',
      model: 'A000066',
      brand: 'Arduino',
      quantity: 25,
      unit: '個',
      location: 'A1-001',
      purchaseDate: '2024-01-15',
      price: 850,
      description: '微控制器開發板，適用於原型開發',
      status: 'available'
    },
    {
      id: 2,
      name: '不鏽鋼螺絲',
      category: 'mechanical',
      model: 'M3x10',
      brand: '台灣螺絲',
      quantity: 500,
      unit: '顆',
      location: 'B2-050',
      purchaseDate: '2024-02-01',
      price: 2,
      description: 'M3規格不鏽鋼十字螺絲',
      status: 'available'
    },
    {
      id: 3,
      name: '工業膠帶',
      category: 'material',
      model: '3M-471',
      brand: '3M',
      quantity: 12,
      unit: '捲',
      location: 'C3-025',
      purchaseDate: '2024-01-20',
      price: 120,
      description: '高溫耐用工業膠帶',
      status: 'low_stock'
    },
    {
      id: 4,
      name: 'Raspberry Pi 4',
      category: 'electronic',
      model: 'RPi4-8GB',
      brand: 'Raspberry Pi Foundation',
      quantity: 8,
      unit: '個',
      location: 'A1-010',
      purchaseDate: '2024-03-01',
      price: 2400,
      description: '8GB RAM版本單板電腦',
      status: 'available'
    },
    {
      id: 5,
      name: '軸承',
      category: 'mechanical',
      model: '6001-2RS',
      brand: 'SKF',
      quantity: 0,
      unit: '個',
      location: 'B1-015',
      purchaseDate: '2023-12-10',
      price: 150,
      description: '深溝球軸承，密封型',
      status: 'out_of_stock'
    }
  ]

  // 獲取庫存列表
  const fetchInventory = async (filters = {}, page = 1, pageSize = 10) => {
    loading.value = true
    try {
      // TODO: 實際API調用
      // const response = await api.get('/api/inventory', { params: { ...filters, page, pageSize } })
      
      // 模擬API延遲
      await new Promise(resolve => setTimeout(resolve, 500))
      
      // 模擬篩選
      let filteredData = [...mockInventoryData]
      
      if (filters.name) {
        filteredData = filteredData.filter(item => 
          item.name.toLowerCase().includes(filters.name.toLowerCase())
        )
      }
      
      if (filters.category) {
        filteredData = filteredData.filter(item => item.category === filters.category)
      }
      
      if (filters.location) {
        filteredData = filteredData.filter(item => 
          item.location.toLowerCase().includes(filters.location.toLowerCase())
        )
      }
      
      // 分頁處理
      const startIndex = (page - 1) * pageSize
      const endIndex = startIndex + pageSize
      const paginatedData = filteredData.slice(startIndex, endIndex)
      
      inventoryList.value = paginatedData
      pagination.total = filteredData.length
      pagination.currentPage = page
      pagination.pageSize = pageSize
      
      return { success: true, data: paginatedData, total: filteredData.length }
    } catch (error) {
      console.error('Fetch inventory error:', error)
      return { success: false, error: error.message }
    } finally {
      loading.value = false
    }
  }

  // 新增庫存項目
  const addInventoryItem = async (itemData) => {
    try {
      // TODO: 實際API調用
      // const response = await api.post('/api/inventory', itemData)
      
      // 模擬新增
      const newItem = {
        id: Date.now(),
        ...itemData,
        status: 'available'
      }
      
      mockInventoryData.unshift(newItem)
      
      return { success: true, data: newItem }
    } catch (error) {
      console.error('Add inventory error:', error)
      return { success: false, error: error.message }
    }
  }

  // 更新庫存項目
  const updateInventoryItem = async (id, itemData) => {
    try {
      // TODO: 實際API調用
      // const response = await api.put(`/api/inventory/${id}`, itemData)
      
      // 模擬更新
      const index = mockInventoryData.findIndex(item => item.id === id)
      if (index !== -1) {
        mockInventoryData[index] = { ...mockInventoryData[index], ...itemData }
        return { success: true, data: mockInventoryData[index] }
      }
      
      return { success: false, error: '項目不存在' }
    } catch (error) {
      console.error('Update inventory error:', error)
      return { success: false, error: error.message }
    }
  }

  // 刪除庫存項目
  const deleteInventoryItem = async (id) => {
    try {
      // TODO: 實際API調用
      // const response = await api.delete(`/api/inventory/${id}`)
      
      // 模擬刪除
      const index = mockInventoryData.findIndex(item => item.id === id)
      if (index !== -1) {
        mockInventoryData.splice(index, 1)
        return { success: true }
      }
      
      return { success: false, error: '項目不存在' }
    } catch (error) {
      console.error('Delete inventory error:', error)
      return { success: false, error: error.message }
    }
  }

  // 批量上傳Excel資料
  const bulkUploadInventory = async (excelData) => {
    try {
      // TODO: 實際API調用
      // const response = await api.post('/api/inventory/bulk-upload', { data: excelData })
      
      // 模擬批量處理
      const newItems = excelData.map(item => ({
        id: Date.now() + Math.random(),
        ...item,
        status: 'available'
      }))
      
      mockInventoryData.unshift(...newItems)
      
      return { success: true, data: newItems, imported: newItems.length }
    } catch (error) {
      console.error('Bulk upload error:', error)
      return { success: false, error: error.message }
    }
  }

  // 獲取庫存統計
  const getInventoryStats = () => {
    const total = mockInventoryData.length
    const available = mockInventoryData.filter(item => item.status === 'available').length
    const lowStock = mockInventoryData.filter(item => item.status === 'low_stock').length
    const outOfStock = mockInventoryData.filter(item => item.status === 'out_of_stock').length
    
    return {
      total,
      available,
      lowStock,
      outOfStock
    }
  }

  return {
    inventoryList,
    loading,
    pagination,
    fetchInventory,
    addInventoryItem,
    updateInventoryItem,
    deleteInventoryItem,
    bulkUploadInventory,
    getInventoryStats
  }
})