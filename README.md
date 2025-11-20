# NetWit — Big Data Ingestion & Credit-Controlled API System

**Author:** Saif Ali  
**Role:** MERN Developer

> This project ingests multi-format big data (CSV/JSON), normalizes it, stores it in MongoDB, and exposes a credit-regulated REST API with authentication, logging, pagination, and performance tracking.

---


## 📁 Project Structure

```
/src
  /api
    server.js
    models.js
  /ingestion
    ingest.js
    /helpers
      normalize.js
      detectFormat.js
/docs
/sample-output
/raw_data
README.md
```

---

## 🚀 Setup Instructions (Local Machine)

### 1️⃣ Install dependencies:
```bash
npm install
```

### 2️⃣ Create `.env` file (project root):
```
ADMIN_API_KEY=supersecret
MONGODB_URI=mongodb://127.0.0.1:27017/netwit
PORT=8000
DEFAULT_CREDIT_COST=1
```

### 3️⃣ Start MongoDB:
If using local:
```bash
mongod
```

If using Docker:
```bash
docker-compose up -d
```

### 4️⃣ Run Data Ingestion:
Place sample CSV/JSON files inside `/raw_data` folder.

```bash
npm run ingest
```

### 5️⃣ Start the API Server:
```bash
npm start
```

---

## 🧾 Admin API (Create Users + Assign Credits)

### Create a user:
```
POST http://localhost:8000/admin/create-user
Headers:
  x-admin-key: supersecret
  Content-Type: application/json

Body:
{
  "user_id": "saif",
  "api_key": "saif-key-123",
  "credits": 100
}
```

### Add more credits:
```
POST http://localhost:8000/admin/assign-credits
Headers:
  x-admin-key: supersecret
Body:
{
  "api_key": "saif-key-123",
  "credits": 50
}
```

---

## 🔐 User API (Fetch Data)

```
GET http://localhost:8000/api/data?limit=10&page=1
Headers:
  x-api-key: saif-key-123
```

### Response Example:
```json
{
  "metadata": {
    "total_records": 1,
    "page": 1,
    "limit": 10,
    "credits_used": 1,
    "response_time_ms": 65
  },
  "data": [...]
}
```

---

## 💳 Credit System (How It Works)

- Each user has API credits  
- Every API request deducts 1 credit  
- If credits = 0 → API denies access  
- Admin can top-up anytime  
- All usage logged in database  

---

## ⚙️ Features

✔ Multi-format ingestion  
✔ Schema normalization  
✔ Duplicate handling  
✔ MongoDB storage + indexing  
✔ Admin panel (credits)  
✔ API key auth  
✔ Per-request credit deduction  
✔ Pagination, metadata, logs  
✔ CSV export  
✔ Terminal ingestion logs  

---

## 📘 Notes for Reviewer

- Clean modular code  
- Scalable design  
- Ready for Docker deployment  
- Can be extended to BigQuery / ClickHouse  
- Full end-to-end tested  

---

**Saif Ali**  
MERN Developer
