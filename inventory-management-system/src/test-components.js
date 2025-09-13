// 測試各個組件是否能正常導入
console.log('Testing component imports...')

try {
  console.log('✓ Starting tests')
  
  // 測試Vue核心
  import { createApp, ref } from 'vue'
  console.log('✓ Vue core imported')
  
  // 測試Element Plus
  import ElementPlus from 'element-plus'
  console.log('✓ Element Plus imported')
  
  // 測試路由
  import router from './router/index.js'
  console.log('✓ Router imported')
  
  // 測試狀態管理
  import { useUserStore } from './stores/user.js'
  console.log('✓ User store imported')
  
  console.log('✓ All basic imports successful')
} catch (error) {
  console.error('✗ Import error:', error)
}