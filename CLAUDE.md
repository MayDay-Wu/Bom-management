# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

呆滯庫存管理系統 - A Vue.js-based inventory management system for stagnant inventory control. This frontend application integrates with Figma design components and supports three user roles: warehouse staff, engineers, and administrators.

## Development Commands

```bash
# 安裝依賴
npm install

# 啟動開發服務器
npm run dev

# 建置生產版本
npm run build

# 預覽生產版本
npm run preview

# 代碼檢查
npm run lint (如果配置了)

# 類型檢查
npm run type-check (如果配置了)
```

## Architecture Notes

### Technology Stack
- **前端框架**: Vue.js 3 (Composition API)
- **UI框架**: Element Plus
- **路由管理**: Vue Router 4
- **狀態管理**: Pinia
- **建置工具**: Vite
- **樣式**: CSS + Element Plus + 現代工業風設計
- **圖標**: Element Plus Icons + Heroicons (來自Figma)

### 目錄結構
```
src/
├── components/     # 可復用組件
├── views/         # 頁面組件
├── layouts/       # 佈局組件
├── router/        # 路由配置
├── stores/        # Pinia狀態管理
├── utils/         # 工具函數
├── api/           # API接口
└── types/         # TypeScript類型定義
```

### 核心功能模組
1. **使用者認證** (`LoginView.vue`)
2. **庫存管理** (`InventoryView.vue`) - 倉管使用
3. **庫存查詢** (`SearchView.vue`) - 工程師使用  
4. **預約管理** (`ReservationsView.vue`) - 所有角色
5. **使用者管理** (`UsersView.vue`) - 管理員使用

## Design Workflow

When working on this project, follow these steps:

1. 理解我的需求跟要求 (Understand requirements and requests)
2. 簡單詢問不清楚的地方 (Ask clarifying questions for unclear parts)
3. 拆解細分工作項目 (Break down and subdivide work items)
4. 項目完成前讓我確認 (Confirm with user before completing items)
5. 當確認完一個項目時請將此記錄於一份文檔中 (Record completed items in documentation)
6. 所有程式以及文檔都必須要分門別類，但不要分得太細 (All code and documentation must be categorized, but not too granular)

## Figma Integration

This project uses Figma as the design system source. When working on UI components:
- Reference Figma designs for component specifications
- Maintain consistency with Figma design tokens (colors, spacing, typography)
- Use Figma component naming conventions in code
- 使用現代工業風設計，簡單圖標為主，避免複雜美術設計

## User Roles & Permissions

### 角色權限說明
- **倉管人員 (warehouse)**: 庫存管理、預約處理
- **工程師 (engineer)**: 庫存查詢、零件預約
- **管理員 (admin)**: 所有功能 + 使用者管理

### 路由權限控制
路由守衛在 `src/router/index.js` 中配置，根據使用者角色控制頁面訪問權限。

## Current Status

### ✅ 已完成功能 (2025-09-13)
- **基礎架構**: Vue.js 3 + Element Plus + Pinia + Vue Router 完整搭建
- **使用者認證**: 三角色登入系統（倉管、工程師、管理員），包含表單驗證和角色重定向
- **權限控制**: 基於角色的頁面訪問控制和路由守衛
- **庫存管理**: 完整的CRUD功能，支援篩選、分頁、Excel批量上傳
- **庫存查詢**: 工程師專用的搜尋和預約功能
- **預約管理**: 倉管處理工程師的零件預約申請（工程師角色已移除此選單）
- **使用者管理**: 管理員專用的使用者建立和管理功能
- **響應式佈局**: 全螢幕佈局，修復了主要的CSS衝突問題
- **組件系統**: 所有表單組件正常運作，修復了初始化順序問題

### 🎨 下一階段重點
- **UI樣式優化**: 排版、間距、字體等視覺效果調整
- **表單體驗改善**: 輸入框樣式、驗證提示、互動反饋優化  
- **色彩系統調整**: 根據Figma設計規範調整顏色配置
- **細節完善**: 載入狀態、動畫效果、錯誤處理提示

### 📋 技術債務
- API接口集成（目前使用模擬資料）
- SSE即時功能實現
- 單元測試和E2E測試
- 性能優化和代碼分割

## Configuration

### 環境配置
- 開發服務器運行在 http://localhost:5173/
- 支援 Vue DevTools
- 支援熱重載 (HMR)

### 設計系統
- 主色調: #3498db (現代藍)
- 成功色: #27ae60 (綠)
- 警告色: #f39c12 (橙)
- 危險色: #e74c3c (紅)
- 文字色: #2c3e50 (深灰)
- 背景色: #f8f9fa (淺灰)

### 即時功能
- 計劃使用 SSE (Server-Sent Events) 實現庫存即時同步
- API 預留位置已在各組件中標註 TODO

## Backend API Requirements

系統需要以下後端API支援：

### 認證相關
- `POST /api/auth/login` - 使用者登入
- `POST /api/auth/register` - 使用者註冊  
- `GET /api/auth/profile` - 獲取使用者資訊
- `POST /api/auth/logout` - 登出

### 庫存管理
- `GET /api/inventory` - 獲取庫存清單
- `POST /api/inventory` - 新增庫存項目
- `PUT /api/inventory/:id` - 更新庫存項目
- `DELETE /api/inventory/:id` - 刪除庫存項目
- `POST /api/inventory/bulk-upload` - Excel批量上傳

### 預約功能
- `POST /api/reservations` - 建立預約
- `GET /api/reservations` - 獲取預約清單
- `PUT /api/reservations/:id` - 更新預約狀態
- `DELETE /api/reservations/:id` - 取消預約

### 使用者管理
- `GET /api/users` - 獲取使用者清單
- `POST /api/users` - 新增使用者
- `PUT /api/users/:id` - 更新使用者
- `DELETE /api/users/:id` - 刪除使用者

### 即時同步
- `GET /api/sse/inventory-updates` - SSE庫存更新訂閱

## Development Notes

- 所有表單都有完整的驗證規則
- 支援Excel檔案上傳和解析 (使用xlsx庫)
- 實現了角色基礎的權限控制
- 採用響應式設計，主要針對桌面設備
- 組件間通信使用 props/emits 和 Pinia store
- 錯誤處理和使用者反饋通過 Element Plus Message 組件