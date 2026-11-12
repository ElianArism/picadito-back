# Chat Backend

A scalable, maintainable backend for a real-time messaging application, built with Node.js and TypeScript.

## Overview

This project provides the backend infrastructure for a real-time chat application, including user authentication, conversation management, message persistence, and real-time communication.

The application aims to follow clean architecture principles, emphasizing separation of concerns, maintainability, security, and extensibility.

## Tech Stack

| Technology | Purpose                               |
| ---------- | ------------------------------------- |
| Node.js    | JavaScript runtime                    |
| TypeScript | Static typing and type safety         |
| Express.js | HTTP API framework                    |
| PostgreSQL | Relational database                   |
| Prisma     | ORM and database migrations           |
| JWT        | Token-based authentication            |
| bcrypt     | Password hashing                      |
| WebSockets | Real-time bidirectional communication |
| Zod        | Request and environment validation    |

## Core Features

### Authentication & Authorization

- User registration and login
- Secure password hashing
- JWT-based authentication
- Protected API endpoints
- User authorization

### User Management

- User profile management
- User lookup
- Account information updates

### Conversations

- Create conversations
- Retrieve user conversations
- Support one-to-one and group conversations
- Manage conversation participants

### Messaging

- Send and receive messages
- Persist message history
- Retrieve messages with pagination
- Track message timestamps
- Support real-time message delivery

### Real-Time Communication

- WebSocket connections
- Instant message delivery
- User connection management
- Typing indicators
- Online/offline presence

## Project Structure

Proposed directory structure:

```text
src/
├── config/
│   ├── env.ts
│   └── database.ts
├── modules/
│   ├── auth/
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   ├── auth.routes.ts
│   │   └── auth.schema.ts
│   ├── users/
│   ├── conversations/
│   └── messages/
├── realtime/
│   ├── websocket.ts
│   └── handlers/
├── middlewares/
│   ├── auth.middleware.ts
│   └── error.middleware.ts
├── shared/
│   ├── errors/
│   ├── types/
│   └── utils/
├── app.ts
└── server.ts

prisma/
├── schema.prisma
└── migrations/

tests/
```

The application follows a modular approach, organizing business logic by domain rather than technical responsibility alone.

## Getting Started

### Prerequisites

- Node.js 22+
- npm
- PostgreSQL

### Installation

Clone the repository and install dependencies.

```bash
git clone <repository-url>
cd <project-directory>
npm install
```

### Environment Variables

Create a `.env` file in the project root:

```env
NODE_ENV=development
PORT=3000

DATABASE_URL=postgresql://user:password@localhost:5432/chat_db

JWT_SECRET=replace_with_a_secure_secret
JWT_EXPIRES_IN=1h
```

Never commit sensitive environment variables to version control.

### Database Setup

After configuring the database connection, generate the Prisma client and apply migrations.

```bash
npx prisma generate
npx prisma migrate dev
```

### Running the Application

Start the development server:

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

Run the compiled application:

```bash
npm start
```

These commands assume the corresponding scripts have been configured in `package.json`.

## API Design

The REST API is intended to handle authentication, user management, conversation management, and message history.

Proposed endpoints:

| Method | Endpoint                      | Description              |
| ------ | ----------------------------- | ------------------------ |
| POST   | `/auth/register`              | Register a user          |
| POST   | `/auth/login`                 | Authenticate a user      |
| GET    | `/users/me`                   | Get current user         |
| GET    | `/conversations`              | List user conversations  |
| POST   | `/conversations`              | Create a conversation    |
| GET    | `/conversations/:id`          | Get conversation details |
| GET    | `/conversations/:id/messages` | Retrieve message history |
| POST   | `/conversations/:id/messages` | Send a message           |

All protected endpoints require authentication and appropriate authorization.

## Real-Time Architecture

WebSockets provide persistent, bidirectional communication between clients and the backend.

The proposed real-time layer will support:

- Connection authentication
- Message delivery
- Conversation-based subscriptions
- Typing notifications
- Presence updates

Message persistence and delivery should remain separate responsibilities to ensure consistency and maintainability.

## Security Considerations

- Hash passwords using bcrypt
- Validate incoming requests
- Verify JWT signatures and expiration
- Enforce authorization at the resource level
- Apply rate limiting to sensitive endpoints
- Restrict CORS to trusted origins
- Protect environment variables and secrets
- Avoid exposing sensitive data in logs

## Development Guidelines

- Enable strict TypeScript checks
- Prefer explicit types for public interfaces
- Keep controllers thin
- Encapsulate business logic in services
- Separate persistence logic from business rules
- Use dependency injection where appropriate
- Handle errors consistently
- Write unit and integration tests for critical functionality

## Testing
