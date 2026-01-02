# E-commerce Microservices Application

A microservices-based e-commerce application built with NestJS.

## Services

1. **API Gateway** (Port 3000)
   - Single entry point for all microservices
   - Routes requests to appropriate services
   - JWT-based authentication and authorization
   - Rate limiting and throttling
   - Cross-service aggregation (e.g., add item to cart with product validation)
   - CORS enabled for cross-origin requests
   - Global request validation pipeline
   - Centralized API documentation with Swagger

2. **Product Service** (Port 3001) - MongoDB
   - Manages product catalog
   - CRUD operations for products
   - Stock management
   - Event publishing for product changes

3. **Shopping Cart Service** (Port 3002) - MongoDB
   - Manages user shopping carts (user-aware via authentication)
   - Add/remove/update cart items
   - Calculate cart totals

4. **Discount Service** (Port 3003) - PostgreSQL
   - Manages discount codes
   - Apply discounts to orders
   - Discount validation and usage tracking
   - gRPC server (Port 50051) for inter-service communication

5. **Order Service** (Port 3004) - PostgreSQL
   - Manages orders
   - Order creation and status management
   - Order history
   - Event publishing (ORDER_CREATED, ORDER_STATUS_CHANGED)
   - gRPC client for Discount Service communication

6. **Customer Service** (Port 3005) - PostgreSQL
   - Manages customer information
   - Customer CRUD operations
   - Customer profile management
   - Authentication (registration, login, JWT token generation)
   - Customer activation/deactivation
   - RabbitMQ event consumer integration

## Prerequisites

- Node.js 20+
- Docker and Docker Compose (optional, for containerized setup)
- MongoDB (for Product and Shopping Cart services)
- PostgreSQL (for Discount, Order, and Customer services)
- RabbitMQ (for event messaging between services)

## Getting Started

### Option 1: Using Docker Compose (Recommended)

1. Start all services with Docker Compose:
```bash
docker-compose up -d
```

This will start:
- MongoDB on port 27017
- PostgreSQL on port 5432
- RabbitMQ on port 5672 (AMQP) and 15672 (Management UI)
- All microservices on ports 3000-3005
- Discount Service gRPC server on port 50051

### Option 2: Local Development

1. Install dependencies for all services:
```bash
npm run install:all
```

2. Start MongoDB and PostgreSQL locally

3. Start all services:
```bash
npm run start:all
```

Or start individual services:
```bash
npm run start:gateway
npm run start:product
npm run start:cart
npm run start:discount
npm run start:order
npm run start:customer
```

## Environment Variables

Each service has its own `.env` file. See `.env.example` in each service directory.

### Product Service
- `PORT=3001`
- `MONGODB_URI=mongodb://localhost:27017/product-db`

### Shopping Cart Service
- `PORT=3002`
- `MONGODB_URI=mongodb://localhost:27017/cart-db`

### Discount Service
- `PORT=3003`
- `DB_HOST=localhost`
- `DB_PORT=5432`
- `DB_USERNAME=postgres`
- `DB_PASSWORD=postgres`
- `DB_NAME=discount_db`
- `GRPC_URL=0.0.0.0:50051` (gRPC server address, optional)

### Order Service
- `PORT=3004`
- `DB_HOST=localhost`
- `DB_PORT=5432`
- `DB_USERNAME=postgres`
- `DB_PASSWORD=postgres`
- `DB_NAME=order_db`
- `DISCOUNT_GRPC_URL=localhost:50051` (Discount Service gRPC endpoint, optional)

### Customer Service
- `PORT=3005`
- `DB_HOST=localhost`
- `DB_PORT=5432`
- `DB_USERNAME=postgres`
- `DB_PASSWORD=postgres`
- `DB_NAME=customer_db`
- `RABBITMQ_URL=amqp://guest:guest@localhost:5672` (optional, for event consumption)

### API Gateway
- `PORT=3000`
- `PRODUCT_SERVICE_URL=http://localhost:3001`
- `CART_SERVICE_URL=http://localhost:3002`
- `DISCOUNT_SERVICE_URL=http://localhost:3003`
- `ORDER_SERVICE_URL=http://localhost:3004`
- `CUSTOMER_SERVICE_URL=http://localhost:3005`
- `JWT_SECRET=your-secret-key-change-in-production` (required for JWT authentication)

## API Documentation (Swagger)

All services include Swagger/OpenAPI documentation accessible at `/api` endpoint:

- **API Gateway**: http://localhost:3000/api
- **Product Service**: http://localhost:3001/api
- **Shopping Cart Service**: http://localhost:3002/api
- **Discount Service**: http://localhost:3003/api
- **Order Service**: http://localhost:3004/api
- **Customer Service**: http://localhost:3005/api

## API Endpoints

### Product Service (http://localhost:3001)
- `GET /products` - Get all products
- `GET /products/:id` - Get product by ID
- `POST /products` - Create product
- `PATCH /products/:id` - Update product
- `DELETE /products/:id` - Delete product

### Shopping Cart Service (http://localhost:3002)
- `GET /cart` - Get authenticated user's cart (requires authentication)
- `POST /cart/items` - Add item to cart (requires authentication)
- `PATCH /cart/items/:productId` - Update cart item (requires authentication)
- `DELETE /cart/items/:productId` - Remove item from cart (requires authentication)
- `DELETE /cart` - Clear cart (requires authentication)

### Discount Service (http://localhost:3003)
- `GET /discounts` - Get all active discounts
- `GET /discounts/:id` - Get discount by ID
- `GET /discounts/code/:code` - Get discount by code
- `POST /discounts` - Create discount
- `POST /discounts/apply` - Apply discount code
- `PATCH /discounts/:id` - Update discount
- `DELETE /discounts/:id` - Delete discount

### Order Service (http://localhost:3004)
- `GET /orders` - Get all orders
- `GET /orders/:id` - Get order by ID
- `GET /orders/user/:userId` - Get user's orders
- `POST /orders` - Create order
- `PATCH /orders/:id` - Update order
- `PATCH /orders/:id/status` - Update order status
- `DELETE /orders/:id` - Delete order

### Customer Service (http://localhost:3005)
- `GET /customers` - Get all customers
- `GET /customers/:id` - Get customer by ID
- `GET /customers/email/:email` - Get customer by email
- `POST /customers` - Create customer
- `PATCH /customers/:id` - Update customer
- `PATCH /customers/:id/activate` - Activate customer
- `PATCH /customers/:id/deactivate` - Deactivate customer
- `DELETE /customers/:id` - Delete customer
- `POST /auth/register` - Register a new customer
- `POST /auth/login` - Login and receive JWT token

### API Gateway (http://localhost:3000)
The API Gateway provides a unified entry point for all services with additional features:

**Public Endpoints (No Authentication Required):**
- `GET /products` - Get all products
- `GET /products/:id` - Get product by ID
- `GET /discounts` - Get all active discounts
- `GET /discounts/:id` - Get discount by ID
- `POST /auth/register` - Register a new customer
- `POST /auth/login` - Login and receive JWT token

**Protected Endpoints (JWT Authentication Required):**
- `POST /products` - Create product (admin)
- `PATCH /products/:id` - Update product (admin)
- `DELETE /products/:id` - Delete product (admin)
- `GET /cart` - Get authenticated user's cart
- `POST /cart/items` - Add item to cart (uses aggregator service)
- `PATCH /cart/items/:productId` - Update cart item
- `DELETE /cart/items/:productId` - Remove item from cart
- `DELETE /cart` - Clear cart
- `POST /discounts/apply` - Apply discount code
- `GET /orders` - Get authenticated user's orders
- `GET /orders/:id` - Get order by ID
- `GET /orders/user/:userId` - Get user's orders
- `POST /orders` - Create order (userId automatically set from JWT)
- `PATCH /orders/:id` - Update order
- `PATCH /orders/:id/status` - Update order status
- `GET /customers` - Get all customers (admin)
- `GET /customers/:id` - Get customer by ID
- `GET /customers/email/:email` - Get customer by email
- `POST /customers` - Create customer
- `PATCH /customers/:id` - Update customer
- `DELETE /customers/:id` - Delete customer

**Rate Limiting:**
- All endpoints have rate limiting enabled with different limits:
  - Public endpoints: 200 requests/minute
  - Auth endpoints: 5-10 requests/minute
  - Protected endpoints: 20-100 requests/minute depending on operation

**Authentication:**
Use JWT Bearer token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

## Architecture Features

### Authentication & Authorization

The API Gateway implements JWT-based authentication:
- **Registration**: `POST /auth/register` - Creates a new customer account
- **Login**: `POST /auth/login` - Returns JWT token for authenticated requests
- **JWT Strategy**: Validates tokens and extracts user information (userId, email)
- **Guards**: Most endpoints require valid JWT tokens (except public endpoints marked with `@Public()`)
- **User Context**: Authenticated user information is automatically injected into protected endpoints

### Aggregator Service

The API Gateway includes an aggregator service for cross-service operations:
- **Add Item to Cart**: Aggregates Product Service and Cart Service
  1. Fetches product details from Product Service
  2. Validates product exists and retrieves current price
  3. Adds item to cart with validated product information
  4. Returns enriched response with both cart and product data

### Event Messaging (RabbitMQ)

Asynchronous communication between services using RabbitMQ:
- **Event Publisher**: Shared service for publishing events to RabbitMQ
- **Order Events**: Order Service publishes `ORDER_CREATED` and `ORDER_STATUS_CHANGED` events
- **Product Events**: Ready for implementation (`PRODUCT_CREATED`, `PRODUCT_UPDATED`, `PRODUCT_PRICE_CHANGED`)
- **Cart Events**: Ready for implementation (`CART_ITEM_ADDED`, `CART_ITEM_REMOVED`)
- **Customer Events**: Ready for implementation (`CUSTOMER_REGISTERED`, `CUSTOMER_UPDATED`)

**RabbitMQ Management UI**: http://localhost:15672 (username: `guest`, password: `guest`)

For detailed event messaging documentation, see:
- [Event Messaging Guide](./shared/events/EVENT_MESSAGING_GUIDE.md)
- [Implementation Summary](./IMPLEMENTATION_SUMMARY.md)

### Rate Limiting

All endpoints are protected with rate limiting using `@nestjs/throttler`:
- Prevents abuse and ensures fair usage
- Different limits for different endpoint types
- Limits are per endpoint, not global

### Request Validation

All services use global validation pipes:
- Automatic request body validation using `class-validator`
- Whitelist mode (strips unknown properties)
- Automatic type transformation
- Ensures data integrity across all endpoints

### CORS Configuration

API Gateway has CORS enabled:
- Allows cross-origin requests
- Essential for frontend applications consuming the API
- Can be configured for specific origins in production

### Inter-Service Communication

The application uses multiple communication patterns:

1. **HTTP/REST** (Primary):
   - API Gateway to individual services
   - Synchronous request-response pattern
   - Used for most operations

2. **gRPC** (Discount Service):
   - Discount Service exposes gRPC server on port 50051
   - Order Service uses gRPC client to call Discount Service
   - Used for high-performance, type-safe inter-service calls
   - Proto file: `discount-service/src/discount/discount.proto`

3. **RabbitMQ** (Event Messaging):
   - Asynchronous event-driven communication
   - Used for decoupled service interactions
   - Events published when state changes occur

## Database Migrations

For detailed migration instructions, see [MIGRATIONS.md](./MIGRATIONS.md).

### Quick Start - Running Migrations

**PostgreSQL Services (Discount, Order & Customer):**
```bash
# Discount Service
cd discount-service
npm run migration:run
npm run seed

# Order Service
cd order-service
npm run migration:run

# Customer Service
cd customer-service
npm run migration:run
```

**MongoDB Services (Product & Shopping Cart):**
```bash
# Product Service
cd product-service
npm run seed

# Shopping Cart Service
cd shopping-cart-service
npm run seed
```

## Event Messaging Setup

To use event messaging features:

1. **Ensure RabbitMQ is running**:
   ```bash
   docker-compose up rabbitmq -d
   ```

2. **Publish events** (example in Order Service):
   ```typescript
   await this.orderEventsService.publishOrderCreated(order);
   ```

3. **Consume events** (see [Event Messaging Guide](./shared/events/EVENT_MESSAGING_GUIDE.md) for details)

## Building for Production

Build all services:
```bash
npm run build:all
```

## Technology Stack

- **Framework**: NestJS
- **Databases**: 
  - MongoDB (Product Service, Shopping Cart Service) - using Mongoose
  - PostgreSQL (Discount Service, Order Service, Customer Service) - using TypeORM
- **Communication Protocols**:
  - HTTP/REST (Primary inter-service communication)
  - gRPC (Discount Service to Order Service)
  - RabbitMQ (Asynchronous event messaging)
- **Message Broker**: RabbitMQ (Event messaging)
- **Authentication**: JWT (JSON Web Tokens) with Passport.js
- **Validation**: class-validator and class-transformer
- **API Documentation**: Swagger/OpenAPI
- **Rate Limiting**: @nestjs/throttler
- **CORS**: Enabled for cross-origin requests

## License

UNLICENSED
