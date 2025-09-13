# 呆滯庫存管理系統 - 後端開發需求清單

**文檔生成日期**: 2025-09-13  
**前端程式分析**: 基於Vue.js 3 + Element Plus + Pinia的完整前端應用

## 📋 目錄
1. [系統概述](#系統概述)
2. [API接口清單](#api接口清單)
3. [資料庫設計需求](#資料庫設計需求)
4. [即時功能需求](#即時功能需求)
5. [安全性需求](#安全性需求)
6. [檔案處理需求](#檔案處理需求)
7. [權限控制需求](#權限控制需求)

---

## 系統概述

### 使用者角色
- **倉管人員 (warehouse)**: 庫存管理、預約處理
- **工程師 (engineer)**: 庫存查詢、零件預約
- **管理員 (admin)**: 所有功能 + 使用者管理

### 核心功能模組
1. 使用者認證與權限管理
2. 庫存管理系統 (CRUD + Excel批量上傳)
3. 庫存查詢與搜索
4. 預約申請與管理
5. 使用者管理 (管理員專用)
6. 即時庫存同步 (SSE)

---

## API接口清單

### 🔐 1. 使用者認證模組

#### POST `/api/auth/login` - 使用者登入
**請求參數:**
```json
{
  "username": "string",
  "password": "string", 
  "role": "warehouse|engineer|admin"
}
```
**回應:**
```json
{
  "success": true,
  "data": {
    "token": "JWT_TOKEN",
    "refreshToken": "REFRESH_TOKEN",
    "user": {
      "id": 1,
      "name": "張三",
      "email": "zhang.san@company.com",
      "role": "warehouse",
      "department": "倉儲部",
      "permissions": ["inventory:read", "inventory:write"]
    }
  }
}
```

#### POST `/api/auth/logout` - 登出
#### GET `/api/auth/profile` - 獲取使用者資訊  
#### POST `/api/auth/refresh` - 刷新JWT Token

---

### 📦 2. 庫存管理模組

#### GET `/api/inventory` - 獲取庫存清單
**請求參數:**
```json
{
  "name": "string (optional)",
  "category": "electronic|mechanical|material (optional)",
  "location": "string (optional)", 
  "page": 1,
  "pageSize": 20
}
```
**回應:**
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": 1,
        "name": "Arduino Uno R3",
        "category": "electronic",
        "model": "A000066", 
        "brand": "Arduino",
        "quantity": 25,
        "reservedQuantity": 5,
        "unit": "個",
        "location": "A1-001",
        "purchaseDate": "2024-01-15",
        "price": 850,
        "description": "微控制器開發板",
        "status": "available",
        "lastUpdated": "2024-01-20T10:30:00Z",
        "updatedBy": "張三"
      }
    ],
    "pagination": {
      "page": 1,
      "pageSize": 20,
      "total": 156,
      "totalPages": 8
    }
  }
}
```

#### POST `/api/inventory` - 新增庫存項目
**請求參數:**
```json
{
  "name": "string",
  "category": "electronic|mechanical|material",
  "model": "string",
  "brand": "string (optional)",
  "quantity": "number",
  "unit": "個|顆|捲|盒",
  "location": "string",
  "purchaseDate": "YYYY-MM-DD (optional)",
  "price": "number (optional)",
  "description": "string (optional)"
}
```

#### PUT `/api/inventory/:id` - 更新庫存項目
#### DELETE `/api/inventory/:id` - 刪除庫存項目

#### POST `/api/inventory/bulk-upload` - Excel批量上傳
**請求參數:**
```json
{
  "items": [
    {
      "category": "electronic",
      "name": "電阻器", 
      "model": "R001",
      "quantity": 100,
      "location": "A1-01",
      "description": "10Ω精密電阻器"
    }
  ]
}
```
**回應:**
```json
{
  "success": true,
  "data": {
    "imported": 15,
    "failed": 0,
    "errors": []
  }
}
```

---

### 🔍 3. 庫存查詢模組 (工程師使用)

#### GET `/api/inventory/search` - 庫存搜索查詢
**請求參數:**
```json
{
  "name": "string (optional)",
  "category": "electronic|mechanical|material (optional)",
  "model": "string (optional)",
  "location": "string (optional)",
  "stockStatus": "available|low|empty (optional)",
  "page": 1,
  "pageSize": 20
}
```
**特殊需求:**
- 回傳即時可用庫存數量 (quantity - reservedQuantity)
- 包含已預約數量資訊
- 支援模糊搜索和精確篩選

---

### 📝 4. 預約管理模組

#### POST `/api/reservations` - 建立預約申請  
**請求參數:**
```json
{
  "projectName": "智能門鎖開發",
  "projectCode": "SL2024-001 (optional)",
  "expectedDate": "2024-02-01",
  "priority": "high|medium|low",
  "purpose": "智能門鎖控制電路開發需要精密電阻器",
  "notes": "緊急項目，請優先處理 (optional)",
  "items": [
    {
      "id": 1,
      "name": "電阻器",
      "model": "R001", 
      "requestedQuantity": 10,
      "availableQuantity": 150,
      "location": "A1-01"
    }
  ],
  "totalQuantity": 10
}
```

#### GET `/api/reservations` - 獲取預約清單
**請求參數:**
```json
{
  "status": "pending|approved|completed|rejected (optional)",
  "requester": "string (optional)",
  "projectName": "string (optional)", 
  "dateRange": ["2024-01-01", "2024-01-31"] "(optional)",
  "page": 1,
  "pageSize": 20
}
```

#### PUT `/api/reservations/:id/status` - 更新預約狀態
**請求參數:**
```json
{
  "status": "approved|rejected|completed",
  "notes": "處理備註 (optional)",
  "processedBy": "處理人員名稱"
}
```

#### GET `/api/reservations/stats` - 預約統計資料
**回應:**
```json
{
  "success": true,
  "data": {
    "pending": 5,
    "approved": 12,
    "completed": 25,
    "rejected": 3,
    "total": 45
  }
}
```

---

### 👥 5. 使用者管理模組 (管理員專用)

#### GET `/api/users` - 獲取使用者清單
**請求參數:**
```json
{
  "name": "string (optional)",
  "role": "warehouse|engineer|admin (optional)",
  "status": "active|inactive (optional)",
  "page": 1,
  "pageSize": 20
}
```

#### POST `/api/users` - 新增使用者
**請求參數:**
```json
{
  "name": "張三",
  "email": "zhang.san@company.com",
  "role": "warehouse",
  "department": "倉儲部",
  "phone": "0912345678 (optional)",
  "password": "初始密碼",
  "status": "active",
  "notes": "備註資訊 (optional)"
}
```

#### PUT `/api/users/:id` - 更新使用者資料
#### PUT `/api/users/:id/status` - 切換使用者狀態 (啟用/停用)
#### POST `/api/users/:id/reset-password` - 重設使用者密碼

---

### 🔄 6. 即時同步模組

#### GET `/api/sse/inventory-updates` - SSE即時庫存更新
**Server-Sent Events格式:**
```javascript
// 庫存數量變化
data: {
  "type": "inventory_update",
  "itemId": 1, 
  "quantity": 20,
  "reservedQuantity": 5,
  "lastUpdated": "2024-01-20T10:30:00Z"
}

// 新預約提交
data: {
  "type": "reservation_created",
  "reservationId": "RES001",
  "status": "pending",
  "requester": "張工程師"
}

// 預約狀態變化
data: {
  "type": "reservation_status_changed", 
  "reservationId": "RES001",
  "status": "approved",
  "processedBy": "王倉管"
}
```

---

## 資料庫設計需求

### 主要資料表

#### 1. users - 使用者表
```sql
id (Primary Key)
name (varchar 50, NOT NULL)  
email (varchar 100, UNIQUE, NOT NULL)
role (enum: warehouse|engineer|admin)
department (varchar 50)
phone (varchar 20)
password_hash (varchar 255)
status (enum: active|inactive)
notes (text)
last_login_at (timestamp)
created_at (timestamp)
updated_at (timestamp)
```

#### 2. inventory_items - 庫存項目表
```sql
id (Primary Key)
name (varchar 100, NOT NULL)
category (enum: electronic|mechanical|material)
model (varchar 50, NOT NULL)
brand (varchar 50)
quantity (int, NOT NULL, DEFAULT 0)
reserved_quantity (int, NOT NULL, DEFAULT 0)
unit (varchar 20)
location (varchar 50, NOT NULL)
purchase_date (date)
price (decimal 10,2)
description (text)
status (enum: available|low_stock|out_of_stock)
last_updated_at (timestamp)
updated_by (varchar 50)
created_at (timestamp)
updated_at (timestamp)

INDEX idx_category (category)
INDEX idx_location (location)  
INDEX idx_name (name)
INDEX idx_model (model)
```

#### 3. reservations - 預約表
```sql
id (Primary Key, varchar 20) -- 如: RES001
project_name (varchar 100, NOT NULL)
project_code (varchar 50)
requester_id (Foreign Key to users.id)
requester_name (varchar 50)
expected_date (date, NOT NULL)
priority (enum: high|medium|low)
purpose (text, NOT NULL)
notes (text)
status (enum: pending|approved|completed|rejected)
total_quantity (int)
requested_at (timestamp)
processed_by (varchar 50)
processed_at (timestamp)
approved_at (timestamp)
completed_at (timestamp)
rejected_at (timestamp)
reject_reason (text)
created_at (timestamp)
updated_at (timestamp)

INDEX idx_status (status)
INDEX idx_requester_id (requester_id)
INDEX idx_requested_at (requested_at)
```

#### 4. reservation_items - 預約項目明細表
```sql
id (Primary Key)
reservation_id (Foreign Key to reservations.id)
inventory_item_id (Foreign Key to inventory_items.id)
item_name (varchar 100)
item_model (varchar 50)
requested_quantity (int, NOT NULL)
available_quantity_at_time (int) -- 預約時的可用數量
location (varchar 50)
status (enum: pending|allocated|delivered)
created_at (timestamp)
updated_at (timestamp)
```

#### 5. inventory_logs - 庫存操作記錄表
```sql
id (Primary Key)
inventory_item_id (Foreign Key to inventory_items.id)
operation_type (enum: create|update|delete|reserve|release)
old_quantity (int)
new_quantity (int)
change_quantity (int)
reason (varchar 200) -- 如: 預約扣除、手動調整等
operated_by (varchar 50)
operated_at (timestamp)
related_reservation_id (varchar 20) -- 關聯預約ID
```

---

## 即時功能需求

### Server-Sent Events (SSE) 實現
- **連接端點**: `/api/sse/inventory-updates`
- **認證**: JWT Token驗證
- **事件類型**:
  - `inventory_update`: 庫存數量變化
  - `reservation_created`: 新預約建立
  - `reservation_status_changed`: 預約狀態變更
  - `low_stock_alert`: 庫存不足警告

### 推送時機
1. 庫存數量變更時 (手動修改、預約扣除、Excel批量更新)
2. 新預約申請提交時
3. 預約狀態變更時 (批准、拒絕、完成)
4. 庫存低於警戒線時

---

## 安全性需求

### JWT Token管理
- **Access Token**: 30分鐘有效期
- **Refresh Token**: 7天有效期
- **Token Claims**: userId, role, permissions, exp

### 密碼安全
- 使用bcrypt加密，鹽輪數不少於12
- 密碼長度最少6位
- 支援管理員重設密碼功能

### API安全
- 所有API都需JWT驗證 (除了登入接口)
- CORS設定僅允許前端域名
- 請求頻率限制 (Rate Limiting)
- 輸入參數驗證和SQL注入防護

---

## 檔案處理需求

### Excel上傳處理
- **支援格式**: .xlsx, .xls
- **檔案大小限制**: 5MB
- **欄位順序**: 種類、品名、型號、庫存數量、擺放位置、備註
- **資料驗證**:
  - 種類必須為: 電子元件、機械零件、材料
  - 庫存數量必須為非負整數
  - 品名、型號、位置為必填欄位
- **錯誤處理**: 返回具體行號和錯誤訊息

### Excel範本下載
- 提供標準格式範本
- 包含範例資料
- 格式說明

---

## 權限控制需求

### 角色權限矩陣

| 功能模組 | 倉管人員 | 工程師 | 管理員 |
|---------|---------|-------|-------|
| 庫存查看 | ✅ | ✅ | ✅ |
| 庫存新增/編輯 | ✅ | ❌ | ✅ |
| Excel批量上傳 | ✅ | ❌ | ✅ |
| 庫存搜索 | ✅ | ✅ | ✅ |
| 提交預約 | ❌ | ✅ | ✅ |
| 預約管理 | ✅ | ❌ | ✅ |
| 使用者管理 | ❌ | ❌ | ✅ |

### 接口權限控制
- Middleware驗證使用者角色
- 基於role的路由守護
- 資料過濾 (使用者只能看到有權限的資料)

---

## 技術規格建議

### 後端技術棧
- **語言**: Node.js (Express) / Python (FastAPI) / Java (Spring Boot)
- **資料庫**: PostgreSQL / MySQL
- **快取**: Redis (用於Session、頻繁查詢快取)
- **檔案處理**: multer (Node.js) / 相應語言的Excel處理庫

### 部署需求
- **容器化**: Docker支援
- **環境變數**: JWT_SECRET, DB_CONNECTION等
- **健康檢查**: `/api/health`端點
- **日誌記錄**: 結構化日誌，包含請求追蹤

### API文檔
- **格式**: OpenAPI/Swagger
- **包含**: 所有端點、參數說明、回應範例
- **認證**: JWT Token使用說明

---

## 開發優先順序

### Phase 1 - 核心功能 (1-2週)
1. 使用者認證系統
2. 庫存CRUD基礎功能
3. 基礎權限控制

### Phase 2 - 進階功能 (1-2週) 
1. 預約系統完整實現
2. Excel批量處理
3. 資料驗證和錯誤處理

### Phase 3 - 即時和優化 (1週)
1. SSE即時同步
2. 系統優化和安全加固
3. API文檔和部署準備

---

**文檔版本**: v1.0  
**最後更新**: 2025-09-13  
**分析來源**: 基於Vue.js前端應用程式完整分析