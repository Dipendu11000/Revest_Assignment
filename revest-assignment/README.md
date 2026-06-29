# Revest Solutions — Technical Assignment

**Senior Full Stack Developer** · Submitted by Dipendu Gupta

---

## Overview

This repository contains the complete solution for the Revest Solutions technical assignment. It is split into two independent parts:

| Part | Tech | Port |
|------|------|------|
| `product-service` | NestJS Microservice (REST) | 3001 |
| `order-service` | NestJS Microservice (REST) | 3002 |
| `revest-frontend` | Next.js 14 + TypeScript + MUI | 3000 |

---

## Architecture

```
┌───────────────────────────────────────────────────────────┐
│                      revest-frontend                      │
│              (Next.js 14 + TypeScript + MUI)              │
└───────────────────────────────────────────────────────────┘

┌──────────────────────┐     HTTP     ┌──────────────────────┐
│   product-service    │◄────────────►│   order-service      │
│   :3001              │              │   :3002              │
│                      │              │                      │
│  • GET  /products    │              │  • GET  /orders      │
│  • POST /products    │              │  • POST /orders      │
│  • PUT  /products/:id│              │  • PUT  /orders/:id/ │
│  • DEL  /products/:id│              │    status            │
│  • POST /products/   │              │  • DEL  /orders/:id  │
│    :id/reserve       │              │                      │
│  • POST /products/   │              │                      │
│    :id/release       │              │                      │
└──────────────────────┘              └──────────────────────┘
```

**Inter-service communication:** When a POST /orders request arrives, the Order Service:
1. Calls Product Service `GET /products/:id` to validate each product and fetch its price.
2. Calls Product Service `POST /products/:id/reserve` to decrement stock atomically.
3. If any reservation fails, it rolls back all previously reserved items and returns a 502 error.
4. On order cancellation, it calls `POST /products/:id/release` to restore stock.

---

## Prerequisites

- Node.js ≥ 18
- npm ≥ 9

---

## Running Locally

### 1. Product Service

```bash
cd product-service
npm install
npm run start:dev   # starts on http://localhost:3001
```

Swagger UI: http://localhost:3001/api/docs

### 2. Order Service

> Start the Product Service first — the Order Service calls it on order creation.

```bash
cd order-service
npm install
npm run start:dev   # starts on http://localhost:3002
```

Swagger UI: http://localhost:3002/api/docs

### 3. Frontend

```bash
cd revest-frontend
npm install
npm run dev         # starts on http://localhost:3000
```

---

## API Reference

### Product Service — `http://localhost:3001/api/v1`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/products` | List all products |
| GET | `/products/:id` | Get product by ID |
| POST | `/products` | Create a new product |
| PUT | `/products/:id` | Update a product |
| DELETE | `/products/:id` | Delete a product |
| POST | `/products/:id/reserve` | Reserve stock (called by Order Service) |
| POST | `/products/:id/release` | Release stock on cancellation |

**Create Product — example payload:**
```json
{
  "name": "Smart TV 43 inch",
  "description": "4K UHD Android TV",
  "price": 28999,
  "stock": 10,
  "category": "ELECTRONICS",
  "sku": "ELEC-TV-043"
}
```

---

### Order Service — `http://localhost:3002/api/v1`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/orders` | List all orders |
| GET | `/orders?customerId=xyz` | Filter orders by customer |
| GET | `/orders/:id` | Get a single order with full product details |
| POST | `/orders` | Create an order (calls Product Service internally) |
| PUT | `/orders/:id/status` | Update order status |
| DELETE | `/orders/:id` | Delete a cancelled or delivered order |

**Create Order — example payload:**
```json
{
  "customerId": "CUST-001",
  "customerEmail": "john@example.com",
  "items": [
    { "productId": "<product-uuid-from-product-service>", "quantity": 2 }
  ],
  "shippingAddress": {
    "fullName": "John Doe",
    "addressLine1": "42 MG Road",
    "city": "Bangalore",
    "state": "Karnataka",
    "pincode": "560001",
    "phone": "9876543210"
  },
  "paymentMethod": "UPI",
  "notes": "Please pack securely"
}
```

**Update Order Status:**
```json
{ "status": "SHIPPED" }
```

Valid status transitions: `PENDING → CONFIRMED → PROCESSING → SHIPPED → DELIVERED`  
Cancellation allowed from: `PENDING`, `CONFIRMED`, `PROCESSING`

---

## Frontend

The frontend is a **JSON-driven dynamic form**. All fields are defined in `src/config/formConfig.ts` and rendered by the `DynamicField` component, which reads the `fieldType` property and returns the appropriate MUI component:

| `fieldType` | Rendered Component |
|-------------|-------------------|
| `TEXT` | `<TextField>` |
| `LIST` | `<Select>` (dropdown) |
| `RADIO` | `<RadioGroup>` |
| `TEXTAREA` | `<TextField multiline>` |

### Switching field types

Open `src/config/formConfig.ts` and change any field's `fieldType`. The form re-renders the correct component automatically — no other code changes needed.

Example — change Gender from a dropdown to radio buttons:
```json
{
  "id": 6,
  "name": "Gender",
  "fieldType": "RADIO",        ← was "LIST"
  "listOfValues1": ["Male", "Female", "Others"]
}
```

### Validation

Validation rules (required, minLength, maxLength, email pattern) are derived directly from the JSON config at runtime using `react-hook-form`. No hardcoded rules.

### Data persistence

Submitted form data is saved to `localStorage` under the key `revest_form_submissions`. The Submissions tab lets you view and delete past entries.

---

## Project Structure

```
revest-assignment/
├── product-service/
│   └── src/
│       ├── main.ts
│       ├── app.module.ts
│       └── products/
│           ├── product.entity.ts
│           ├── product.dto.ts
│           ├── products.service.ts
│           ├── products.controller.ts
│           └── products.module.ts
│
├── order-service/
│   └── src/
│       ├── main.ts
│       ├── app.module.ts
│       └── orders/
│           ├── order.entity.ts
│           ├── order.dto.ts
│           ├── orders.service.ts
│           ├── orders.controller.ts
│           ├── orders.module.ts
│           └── product.client.ts   ← HTTP client for Product Service
│
└── revest-frontend/
    └── src/
        ├── app/
        │   ├── layout.tsx
        │   └── page.tsx
        ├── components/
        │   ├── DynamicField.tsx     ← core: renders any field from JSON
        │   ├── SignupForm.tsx
        │   ├── SubmissionHistory.tsx
        │   └── MuiThemeProvider.tsx
        ├── config/
        │   └── formConfig.ts        ← the JSON field config
        ├── types/
        │   └── form.types.ts
        └── utils/
            ├── storage.ts           ← localStorage abstraction
            └── helpers.ts
```

---

## Design Decisions

- **In-memory storage** was chosen over a database to keep the project runnable with zero infrastructure setup — the service and storage layers are cleanly separated so plugging in TypeORM/Mongoose requires only replacing the Map-based store in the service class.
- **Rollback on failed stock reservation** ensures the system stays consistent even when one of multiple items in an order runs out of stock mid-creation.
- **Status transition guard** in the Order Service prevents invalid state changes and makes the order lifecycle predictable.
- **`fieldType`-driven rendering** in the frontend means adding a new input type (e.g. `DATE`, `FILE`) requires only adding a case to `DynamicField.tsx` — the form config, validation, and page remain untouched.
