import { defineStore } from 'pinia'
import { ref, reactive } from 'vue'

export const useReservationsStore = defineStore('reservations', () => {
  const reservationsList = ref([])
  const loading = ref(false)
  const pagination = reactive({
    currentPage: 1,
    pageSize: 10,
    total: 0
  })

  // 模擬預約資料
  const mockReservationsData = [
    {
      id: 1,
      itemId: 1,
      itemName: 'Arduino Uno R3',
      itemModel: 'A000066',
      quantity: 2,
      unit: '個',
      requestedBy: {
        id: 2,
        name: '王工程師',
        role: 'engineer'
      },
      requestDate: '2024-09-10',
      requiredDate: '2024-09-15',
      project: 'IoT感測器專案',
      purpose: '開發原型用',
      status: 'pending',
      notes: '需要兩個板子進行並行測試',
      processedBy: null,
      processedDate: null,
      completedDate: null
    },
    {
      id: 2,
      itemId: 3,
      itemName: '工業膠帶',
      itemModel: '3M-471',
      quantity: 1,
      unit: '捲',
      requestedBy: {
        id: 3,
        name: '李工程師',
        role: 'engineer'
      },
      requestDate: '2024-09-11',
      requiredDate: '2024-09-13',
      project: '機械手臂維修',
      purpose: '設備維護',
      status: 'approved',
      notes: '',
      processedBy: {
        id: 1,
        name: '陳倉管',
        role: 'warehouse'
      },
      processedDate: '2024-09-12',
      completedDate: null
    },
    {
      id: 3,
      itemId: 2,
      itemName: '不鏽鋼螺絲',
      itemModel: 'M3x10',
      quantity: 20,
      unit: '顆',
      requestedBy: {
        id: 2,
        name: '王工程師',
        role: 'engineer'
      },
      requestDate: '2024-09-08',
      requiredDate: '2024-09-10',
      project: '測試治具製作',
      purpose: '組裝固定用',
      status: 'completed',
      notes: '',
      processedBy: {
        id: 1,
        name: '陳倉管',
        role: 'warehouse'
      },
      processedDate: '2024-09-09',
      completedDate: '2024-09-10'
    },
    {
      id: 4,
      itemId: 4,
      itemName: 'Raspberry Pi 4',
      itemModel: 'RPi4-8GB',
      quantity: 1,
      unit: '個',
      requestedBy: {
        id: 4,
        name: '張工程師',
        role: 'engineer'
      },
      requestDate: '2024-09-09',
      requiredDate: '2024-09-12',
      project: '邊緣運算開發',
      purpose: '軟體開發測試',
      status: 'rejected',
      notes: '需求不明確，請重新申請',
      processedBy: {
        id: 1,
        name: '陳倉管',
        role: 'warehouse'
      },
      processedDate: '2024-09-10',
      completedDate: null
    }
  ]

  // 獲取預約列表
  const fetchReservations = async (filters = {}, page = 1, pageSize = 10) => {
    loading.value = true
    try {
      // TODO: 實際API調用
      // const response = await api.get('/api/reservations', { params: { ...filters, page, pageSize } })
      
      // 模擬API延遲
      await new Promise(resolve => setTimeout(resolve, 500))
      
      // 模擬篩選
      let filteredData = [...mockReservationsData]
      
      if (filters.status) {
        filteredData = filteredData.filter(item => item.status === filters.status)
      }
      
      if (filters.requestedBy) {
        filteredData = filteredData.filter(item => 
          item.requestedBy.name.includes(filters.requestedBy)
        )
      }
      
      if (filters.itemName) {
        filteredData = filteredData.filter(item => 
          item.itemName.toLowerCase().includes(filters.itemName.toLowerCase())
        )
      }
      
      // 分頁處理
      const startIndex = (page - 1) * pageSize
      const endIndex = startIndex + pageSize
      const paginatedData = filteredData.slice(startIndex, endIndex)
      
      reservationsList.value = paginatedData
      pagination.total = filteredData.length
      pagination.currentPage = page
      pagination.pageSize = pageSize
      
      return { success: true, data: paginatedData, total: filteredData.length }
    } catch (error) {
      console.error('Fetch reservations error:', error)
      return { success: false, error: error.message }
    } finally {
      loading.value = false
    }
  }

  // 建立新預約
  const createReservation = async (reservationData) => {
    try {
      // TODO: 實際API調用
      // const response = await api.post('/api/reservations', reservationData)
      
      // 模擬建立預約
      const newReservation = {
        id: Date.now(),
        ...reservationData,
        requestDate: new Date().toISOString().split('T')[0],
        status: 'pending',
        processedBy: null,
        processedDate: null,
        completedDate: null
      }
      
      mockReservationsData.unshift(newReservation)
      
      return { success: true, data: newReservation }
    } catch (error) {
      console.error('Create reservation error:', error)
      return { success: false, error: error.message }
    }
  }

  // 更新預約狀態（倉管操作）
  const updateReservationStatus = async (id, status, processedBy, notes = '') => {
    try {
      // TODO: 實際API調用
      // const response = await api.put(`/api/reservations/${id}/status`, { status, processedBy, notes })
      
      // 模擬狀態更新
      const index = mockReservationsData.findIndex(item => item.id === id)
      if (index !== -1) {
        const reservation = mockReservationsData[index]
        reservation.status = status
        reservation.processedBy = processedBy
        reservation.processedDate = new Date().toISOString().split('T')[0]
        if (notes) {
          reservation.notes = notes
        }
        if (status === 'completed') {
          reservation.completedDate = new Date().toISOString().split('T')[0]
        }
        
        return { success: true, data: reservation }
      }
      
      return { success: false, error: '預約不存在' }
    } catch (error) {
      console.error('Update reservation status error:', error)
      return { success: false, error: error.message }
    }
  }

  // 取消預約
  const cancelReservation = async (id) => {
    try {
      // TODO: 實際API調用
      // const response = await api.delete(`/api/reservations/${id}`)
      
      // 模擬取消預約
      const index = mockReservationsData.findIndex(item => item.id === id)
      if (index !== -1) {
        mockReservationsData.splice(index, 1)
        return { success: true }
      }
      
      return { success: false, error: '預約不存在' }
    } catch (error) {
      console.error('Cancel reservation error:', error)
      return { success: false, error: error.message }
    }
  }

  // 獲取預約統計
  const getReservationStats = () => {
    const total = mockReservationsData.length
    const pending = mockReservationsData.filter(item => item.status === 'pending').length
    const approved = mockReservationsData.filter(item => item.status === 'approved').length
    const completed = mockReservationsData.filter(item => item.status === 'completed').length
    const rejected = mockReservationsData.filter(item => item.status === 'rejected').length
    
    return {
      total,
      pending,
      approved,
      completed,
      rejected
    }
  }

  // 根據使用者獲取預約列表
  const getUserReservations = async (userId) => {
    try {
      // TODO: 實際API調用
      // const response = await api.get(`/api/reservations/user/${userId}`)
      
      // 模擬用戶預約查詢
      const userReservations = mockReservationsData.filter(item => 
        item.requestedBy.id === userId
      )
      
      return { success: true, data: userReservations }
    } catch (error) {
      console.error('Get user reservations error:', error)
      return { success: false, error: error.message }
    }
  }

  return {
    reservationsList,
    loading,
    pagination,
    fetchReservations,
    createReservation,
    updateReservationStatus,
    cancelReservation,
    getReservationStats,
    getUserReservations
  }
})