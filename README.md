# 匿名留言板 (Express + SQLite)

## 使用方法

### 1. 安裝
```bash
npm install
```

### 2. 啟動伺服器
開發模式 (會自動重啟)：
```bash
npm run dev
```

正式啟動：
```bash
npm start
```

伺服器會在 http://localhost:3000 運行。

### 3. 環境變數
複製 `.env.example` 為 `.env`，並修改：
- `ADMIN_TOKEN`：管理員密碼（自訂隨機字串）。
- `IP_SECRET`：用來 hash IP 的隨機字串。
- `BAD_WORDS`：禁止出現的關鍵字（逗號分隔）。

### 4. 功能
- 匿名留言 (不需註冊)。 
- 管理員可移除留言。 
- Rate limit 防濫用。 
- 簡單關鍵字過濾。

