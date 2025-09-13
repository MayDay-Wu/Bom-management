<script setup>
// 主應用組件 - 呆滯庫存管理系統
</script>

<template>
  <div id="app" class="app-container">
    <router-view />
  </div>
</template>

<style>
/* 全域樣式重置和基礎設定 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body {
  height: 100%;
  margin: 0;
  padding: 0;
  font-family: 'Inter', 'Helvetica Neue', Helvetica, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', '微软雅黑', Arial, sans-serif;
  background-color: #f8f9fa;
  color: #2c3e50;
  line-height: 1.6;
}

#app {
  height: 100vh;
  width: 100vw;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.app-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  flex: 1;
}

/* 工業風格全域樣式 */
.el-button {
  border-radius: 4px !important;
  font-weight: 500;
  letter-spacing: 0.3px;
  transition: all 0.3s ease;
}

.el-button--primary {
  background-color: #3498db;
  border-color: #3498db;
}

.el-button--primary:hover {
  background-color: #2980b9;
  border-color: #2980b9;
}

.el-button--success {
  background-color: #27ae60;
  border-color: #27ae60;
}

.el-button--success:hover {
  background-color: #229954;
  border-color: #229954;
}

.el-button--warning {
  background-color: #f39c12;
  border-color: #f39c12;
}

.el-button--warning:hover {
  background-color: #e67e22;
  border-color: #e67e22;
}

.el-button--danger {
  background-color: #e74c3c;
  border-color: #e74c3c;
}

.el-button--danger:hover {
  background-color: #c0392b;
  border-color: #c0392b;
}

/* 卡片樣式 */
.el-card {
  border-radius: 8px !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1) !important;
  border: 1px solid #e8e8e8 !important;
}

.el-card__header {
  background-color: #f8f9fa !important;
  border-bottom: 1px solid #e8e8e8 !important;
  padding: 15px 20px !important;
}

/* 表格樣式 */
.el-table {
  border-radius: 6px !important;
  overflow: hidden;
}

.el-table th {
  background-color: #f8f9fa !important;
  color: #2c3e50 !important;
  font-weight: 600 !important;
  border-color: #e8e8e8 !important;
}

.el-table td {
  border-color: #e8e8e8 !important;
}

.el-table--border {
  border-color: #e8e8e8 !important;
}

.el-table tbody tr:hover > td {
  background-color: #f0f9ff !important;
}

/* 輸入框樣式 */
.el-input__wrapper {
  border-radius: 4px !important;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05) !important;
  border: 1px solid #dcdfe6 !important;
}

.el-input__wrapper:hover {
  border-color: #c0c4cc !important;
}

.el-input__wrapper.is-focus {
  border-color: #3498db !important;
  box-shadow: 0 0 0 2px rgba(52, 152, 219, 0.1) !important;
}

/* 選擇器樣式 */
.el-select .el-input__wrapper {
  border-radius: 4px !important;
}

/* 對話框樣式 */
.el-dialog {
  border-radius: 8px !important;
  overflow: hidden;
}

.el-dialog__header {
  background-color: #f8f9fa !important;
  border-bottom: 1px solid #e8e8e8 !important;
  padding: 15px 20px !important;
}

.el-dialog__title {
  color: #2c3e50 !important;
  font-weight: 600 !important;
}

/* 標籤樣式 */
.el-tag {
  border-radius: 4px !important;
  font-weight: 500;
}

/* 表單樣式 */
.el-form-item__label {
  color: #2c3e50 !important;
  font-weight: 500 !important;
}

/* 分頁樣式 */
.el-pagination {
  justify-content: flex-end !important;
}

.el-pagination .btn-prev,
.el-pagination .btn-next,
.el-pagination .el-pager li {
  border-radius: 4px !important;
  margin: 0 2px !important;
}

/* 載入樣式 */
.el-loading-mask {
  background-color: rgba(255, 255, 255, 0.8) !important;
}

/* 訊息提示樣式 */
.el-message {
  border-radius: 6px !important;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15) !important;
}

/* 工具提示樣式 */
.el-tooltip__popper {
  border-radius: 4px !important;
}

/* 下拉選單樣式 */
.el-dropdown-menu {
  border-radius: 6px !important;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15) !important;
}

/* 時間軸樣式 */
.el-timeline-item__content {
  color: #2c3e50 !important;
}

/* 描述列表樣式 */
.el-descriptions__label {
  background-color: #f8f9fa !important;
  color: #2c3e50 !important;
  font-weight: 500 !important;
}

/* 滾動條樣式 */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

/* 響應式設計 */
@media (max-width: 768px) {
  .el-dialog {
    width: 95% !important;
    margin: 0 auto !important;
  }
  
  .el-table {
    font-size: 12px;
  }
  
  .el-button {
    padding: 8px 12px !important;
    font-size: 12px !important;
  }
}

/* 輔助類別 */
.text-center {
  text-align: center;
}

.text-right {
  text-align: right;
}

.text-left {
  text-align: left;
}

.mb-10 {
  margin-bottom: 10px;
}

.mb-15 {
  margin-bottom: 15px;
}

.mb-20 {
  margin-bottom: 20px;
}

.mt-10 {
  margin-top: 10px;
}

.mt-15 {
  margin-top: 15px;
}

.mt-20 {
  margin-top: 20px;
}

.p-10 {
  padding: 10px;
}

.p-15 {
  padding: 15px;
}

.p-20 {
  padding: 20px;
}

.flex {
  display: flex;
}

.flex-center {
  display: flex;
  align-items: center;
  justify-content: center;
}

.flex-between {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.flex-1 {
  flex: 1;
}

.font-bold {
  font-weight: bold;
}

.font-semibold {
  font-weight: 600;
}

.text-primary {
  color: #3498db;
}

.text-success {
  color: #27ae60;
}

.text-warning {
  color: #f39c12;
}

.text-danger {
  color: #e74c3c;
}

.text-muted {
  color: #7f8c8d;
}
</style>
