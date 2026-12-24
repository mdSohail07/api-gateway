# API Gateway with Rate Limiting and Analytics

A backend API Gateway that provides a centralized entry point for multiple microservices. It handles authentication, rate limiting, caching, request routing, load balancing, and API usage analytics.

## Architecture

```mermaid
flowchart TD
    Client --> Gateway
    Gateway --> Auth[API Key Authentication]
    Auth --> RateLimit[Redis Rate Limiting]
    RateLimit --> Cache[Redis Cache]
    Cache --> Router[Request Router]
    Router --> LB[User Service Load Balancer]
    LB --> User1[User Service :3001]
    LB --> User2[User Service :3003]
    Router --> Product[Product Service :3002]
    User1 --> UserDB[(User PostgreSQL DB)]
    User2 --> UserDB
    Product --> ProductDB[(Product PostgreSQL DB)]
    Gateway --> Redis[(Redis)]
    Gateway --> GatewayDB[(Gateway PostgreSQL DB)]
```

## Tech Stack

- **Backend:** Node.js, Express.js
- **Database:** PostgreSQL, Prisma ORM
- **Caching & Rate Limiting:** Redis
- **Validation:** Zod
- **Proxy & Load Balancing:** http-proxy-middleware, Axios
- **Logging:** Morgan
- **Containerization:** Docker, Docker Compose

## Features

- Centralized API Gateway for multiple microservices
- API Key-based authentication
- Redis-based distributed rate limiting
- Redis response caching with cache invalidation
- Request routing and reverse proxy
- Round-robin load balancing for User Service instances
- Health-check endpoints
- PostgreSQL integration with Prisma ORM
- Separate databases for Gateway, User Service, and Product Service
- Request logging and API usage analytics
- API versioning (`/api/v1`)
- Product update validation using Zod
- Dockerized services with Docker Compose

## Project Structure

```text
api-gateway/
├── gateway/
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/
│   │   └── server.js
│   ├── Dockerfile
│   └── .dockerignore
├── user-service/
│   ├── prisma/
│   ├── src/
│   ├── Dockerfile
│   └── prisma.config.ts
├── product-service/
│   ├── prisma/
│   ├── src/
│   ├── Dockerfile
│   └── prisma.config.ts
├── docker-compose.yml
└── README.md
```

## Getting Started

### Prerequisites

- Node.js
- Docker Desktop
- PostgreSQL

### Environment Configuration

Create the following environment files using your local configuration:

- `gateway/.env.docker`
- `user-service/.env.docker`
- `product-service/.env.docker`

Configure the required database URLs, Redis URL, service URLs, and gateway authentication settings. Refer to the environment variables used by each service.

**Never commit actual passwords, API keys, or other secrets.**

### Start the Application

Build and start all containers:

```bash
docker compose up --build -d
```

Check running containers:

```bash
docker compose ps
```

View logs:

```bash
docker compose logs -f
```

Stop the application:

```bash
docker compose down
```

## API Access

All client requests should go through the API Gateway:

```text
http://localhost:3000
```

API version prefix:

```text
/api/v1
```

Example endpoints:

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/users` | Get users |
| POST | `/api/v1/users` | Create user |
| PUT | `/api/v1/users/:id` | Update user |
| DELETE | `/api/v1/users/:id` | Delete user |
| GET | `/api/v1/products` | Get products |
| POST | `/api/v1/products` | Create product |
| PUT | `/api/v1/products/:id` | Update product |
| DELETE | `/api/v1/products/:id` | Delete product |

### Authentication

Send your API key in the request header:

```http
x-api-key: YOUR_API_KEY
```

## Service Ports

| Service | Port |
|---|---:|
| API Gateway | 3000 |
| User Service | 3001 |
| User Service Instance 2 | 3003 |
| Product Service | 3002 |
| Redis | 6379 |
| PostgreSQL | 5432 |

## Learning Outcomes

This project demonstrates practical backend engineering concepts:

- API Gateway architecture
- Microservices communication
- Redis caching and distributed rate limiting
- Reverse proxy and load balancing
- Database integration and ORM migrations
- Docker containerization
- API security and request validation

## Author

**Md Sohail**

GitHub: [@mdSohail07](https://github.com/mdSohail07)
