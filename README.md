# 🛍️ My Shopee E-Commerce Backend System

Hệ thống Backend mô phỏng thương mại điện tử **Shopee** được xây dựng trên nền tảng **NestJS**, thiết kế theo kiến trúc **Microservices** kết hợp **Monolith Gateway**, tích hợp **Prisma ORM**, **RabbitMQ Message Broker**, **PostgreSQL / MySQL** và **Swagger API Documentation**.

---

## 📐 Kiến trúc & Công nghệ (Tech Stack)

### 1. **Core Frameworks & Tools**
* **Framework:** [NestJS](https://nestjs.com/) (TypeScript)
* **ORM:** [Prisma ORM](https://www.prisma.io/) v6+
* **Database:** PostgreSQL / MySQL
* **Message Broker:** [RabbitMQ](https://www.rabbitmq.com/) (Giao tiếp bất đồng bộ giữa Microservices & Email/Notification Service)
* **Authentication:** JWT (JSON Web Tokens) với Access Token & Refresh Token + Guards & Roles
* **Documentation:** Swagger / OpenAPI 3.0

### 2. **Cấu trúc Thư mục Dự án**
```
My_shoppee/
├── shopee_backend/                 # Main API Gateway & Core Modules
│   ├── src/
│   │   ├── common/                 # Guards, Interceptors, Decorators, Helpers
│   │   ├── module-api/             # Core REST APIs
│   │   │   ├── auth/               # Đăng ký, Đăng nhập, JWT Auth
│   │   │   ├── product/            # Quản lý Sản phẩm, Biến thể, Danh mục
│   │   │   ├── cart/               # Quản lý Giỏ hàng & Cart Items
│   │   │   ├── order/              # Checkout & Đặt hàng
│   │   │   ├── voucher/            # Tích hợp gọi Voucher Service
│   │   │   ├── review/             # Đánh giá sản phẩm
│   │   │   ├── notification/       # Thông báo người dùng
│   │   │   └── dashboard/          # Thống kê doanh thu & báo cáo Admin
│   │   └── module-system/          # Core System Services (Prisma, RabbitMQ, Mail)
│   ├── prisma/                     # Schema DB & Migrations
│   └── package.json
│
└── voucher-service/                # Voucher Microservice độc lập
    ├── src/
    │   ├── common/
    │   ├── module-system/          # Prisma DB connection
    │   └── modules-microservice/   # Xử lý Logic Mã giảm giá qua RabbitMQ / RPC
    └── package.json
```

---

## ✨ Các Tính năng Chính (Features)

* 🔐 **Hệ thống Xác thực & Phân quyền (Auth & RBAC):**
  * Đăng ký, đăng nhập cấp JWT Access Token & Refresh Token.
  * Phân quyền Role-based (`BUYER`, `SELLER`, `ADMIN`).
* 📦 **Quản lý Sản phẩm & Biến thể (Product & Variants):**
  * Tìm kiếm, lọc theo danh mục, phân trang chuẩn REST.
  * Hỗ trợ biến thể sản phẩm (Màu sắc, kích thước, giá riêng biệt).
* 🛒 **Giỏ hàng & Đặt hàng (Cart & Order):**
  * Thêm/xóa/sửa số lượng giỏ hàng realtime.
  * Checkout tạo đơn hàng, tính tổng tiền tự động.
* 🎟️ **Voucher Microservice:**
  * Microservice riêng xử lý tính toán giảm giá, hạn chế quá tải cho hệ thống chính.
  * Kết nối bất đồng bộ qua **RabbitMQ**.
* 📧 **RabbitMQ & Mail Notification:**
  * Đẩy event `order.created`, `user.registered` vào Queue.
  * Gửi email xác nhận bất đồng bộ.
* 📊 **Dashboard & Báo cáo:**
  * Thống kê tổng doanh thu, số lượng đơn hàng, thống kê số lượng người dùng.

---

## 🚀 Hướng dẫn Cài đặt & Khởi chạy (Getting Started)

### 1. **Yêu cầu môi trường**
* Node.js (>= v18)
* Docker & Docker Compose (cho RabbitMQ & PostgreSQL)
* npm / yarn / pnpm

### 2. **Cấu hình Bảng biến môi trường (.env)**
Tạo file `.env` tại thư mục `shopee_backend/` và `voucher-service/`:

```env
PORT=3000
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/shopee_db?schema=public"
JWT_SECRET="your_jwt_secret_key"
JWT_EXPIRES_IN="1d"
RABBITMQ_URL="amqp://localhost:5672"
```

### 3. **Khởi động Database & RabbitMQ (Docker)**
```bash
# Khởi chạy Postgres & RabbitMQ container
docker run -d --name postgres-shopee -e POSTGRES_PASSWORD=postgres -p 5432:5432 postgres
docker run -d --name rabbitmq-shopee -p 5672:5672 -p 15672:15672 rabbitmq:3-management
```

### 4. **Khởi chạy Shopee Backend Main API**
```bash
cd shopee_backend

# Cài đặt dependencies
npm install

# Push Prisma Schema vào Database
npx prisma db push

# Generate Prisma Client
npx prisma generate

# Khởi chạy server ở chế độ Development
npm run start:dev
```
Server main sẽ chạy tại: `http://localhost:3000`

### 5. **Khởi chạy Voucher Microservice**
```bash
cd voucher-service

# Cài đặt dependencies
npm install

# Push Prisma Schema
npx prisma db push

# Khởi chạy Microservice
npm run start:dev
```

---

## 📑 Tài liệu API (Swagger API Docs)

Khi dự án khởi chạy, bạn có thể truy cập tài liệu Swagger UI trực quan tại:
🔗 **`http://localhost:3000/api`**

Hoặc có thể import trực tiếp file OpenAPI Spec `swagger.yaml` vào **Postman**, **Insomnia**, hoặc **Swagger Editor**.

---

## 🛠️ Danh sách API Endpoints Chính

| Module | Method | Endpoint | Mô tả |
| :--- | :--- | :--- | :--- |
| **Auth** | `POST` | `/auth/register` | Đăng ký tài khoản |
| **Auth** | `POST` | `/auth/login` | Đăng nhập lấy JWT Token |
| **Auth** | `POST` | `/auth/refresh-token` | Làm mới Access Token |
| **Product** | `GET` | `/product` | Lấy danh sách sản phẩm |
| **Product** | `GET` | `/product/:id` | Xem chi tiết sản phẩm |
| **Product** | `POST` | `/product` | Tạo sản phẩm mới (Seller/Admin) |
| **Cart** | `GET` | `/cart` | Lấy giỏ hàng người dùng |
| **Cart** | `POST` | `/cart/add` | Thêm vào giỏ hàng |
| **Order** | `POST` | `/order` | Đặt hàng (Checkout) |
| **Order** | `GET` | `/order` | Xem lịch sử đơn hàng |
| **Voucher** | `GET` | `/voucher` | Xem danh sách mã giảm giá |
| **Voucher** | `POST` | `/voucher/apply` | Áp dụng mã giảm giá |
| **Dashboard** | `GET` | `/dashboard` | Thống kê doanh thu |

---

## 📄 License
Project này được phát triển phục vụ cho mục đích học tập và làm dự án mẫu (Pet Project / Portfolio).