# Picadito Backend

Picadito is a social app for organizing football matches. The backend is designed to manage accounts, let players organize and join matches, and support group conversations and live updates.

## Current status

`GET /health` is the working endpoint and the quickest way to verify your setup. The Auth module is work in progress. Its source may be absent from a fresh clone if the branch you downloaded predates that work.

| Area | Status |
| --- | --- |
| HTTP server | Express starts and serves `GET /health`. |
| Authentication | The in-progress code declares `POST /auth/sign-up` and `POST /auth/login`. Both currently return `500` for valid JSON requests because Express receives unbound controller methods. The repository stores users in memory, and password hashing, JWT issuance, and request validation still need to be wired in. |
| Users, Events, and Chat | Planned modules for profiles, match participation, and conversations. |
| Persistence and real-time delivery | PostgreSQL, Prisma, and Socket.IO are planned. Local startup requires Node.js and npm. |
| Testing and deployment | Type checking and compilation are available. Automated tests, API documentation, and AWS infrastructure are planned. |

## Download and run locally

### Clone with Git

```bash
git clone https://github.com/ElianArism/picadito-back.git
cd picadito-back
```

For a ZIP download, open the GitHub repository, choose the branch you want, then select **Code → Download ZIP**. Extract the archive and open a terminal in the extracted directory. Use Git if you plan to switch branches, pull updates, or contribute. Repository access is required for either method. [Picadito on GitHub](https://github.com/ElianArism/picadito-back)

### Install dependencies and start the server

The repository pins Node.js `22.23.4` in `.nvmrc`. With `nvm` installed, the first two commands install and select that version. With another version manager, select the same version before running the npm commands. [Node.js 22.23.4 release](https://nodejs.org/en/blog/release/v22.23.4)

```bash
nvm install
nvm use
npm ci
npm run dev
```

`npm ci` installs the versions in `package-lock.json`. `npm run dev` runs the TypeScript entry point with `tsx` and restarts the server on source changes. Run `npm run typecheck` separately because `tsx` executes TypeScript without type-checking it.

Check the server from a second terminal.

```bash
curl -i http://localhost:3000/health
```

The response is HTTP `200` with the HTML body `<h1> Server is up! </h1>`. The health route checks that the HTTP process is responding. You can run the current backend with Node.js and the npm dependencies alone.

`PORT` is the only environment variable the server currently reads. It defaults to `3000`. If that port is already in use, start the server with `PORT=3001 npm run dev`, then check that port from a second terminal.

```bash
curl -i http://localhost:3001/health
```

### Development commands

| Command | What it does |
| --- | --- |
| `npm ci` | Installs dependencies from the lockfile. |
| `npm run dev` | Runs `src/index.ts` in watch mode. |
| `npm run typecheck` | Checks TypeScript without writing output files. |
| `npm run build` | Compiles `src/` into `dist/`. |
| `npm start` | Compiles the code, then runs `dist/index.js`. This command requires the TypeScript dev dependency. |
| `node dist/index.js` | Runs an existing build directly, with runtime dependencies installed. |

On a Git checkout, create a branch for your work with `git switch -c your-branch-name`. Run `npm run typecheck`, `npm run build`, and the health check before handing off a change. Update `package-lock.json` alongside dependency changes. `.gitignore` excludes generated directories and local `.env` files. A future `.env.example` can document configuration names with placeholder values.

### TypeScript configuration

`package.json` already declares Express as a runtime dependency and TypeScript, `tsx`, `@types/node`, and `@types/express` as development dependencies. The `@types` packages supply compile-time declarations. The existing `tsconfig.json` defines the build.

| Setting | Role |
| --- | --- |
| `target: "ES2022"` | Emits JavaScript for an ES2022-capable runtime. |
| `module` and `moduleResolution: "NodeNext"` | Follow Node's module format and import resolution rules. |
| `rootDir: "./src"` and `outDir: "./dist"` | Preserve the source directory layout in the compiled output. The build includes `src/**/*.ts`. |
| `strict` and `noUncheckedIndexedAccess` | Enable stricter type checking and account for possibly missing values in indexed access, such as an array lookup. |
| `esModuleInterop` and `skipLibCheck` | Ease common interop with CommonJS packages and skip checking declaration files themselves. TypeScript still checks your code against those declarations. |
| `forceConsistentCasingInFileNames` and `sourceMap` | Catch inconsistent path casing and emit maps that connect compiled JavaScript to the TypeScript source for debugging. |

#### Why relative imports end in `.js`

ES modules (ESM) use standard JavaScript `import` and `export`. CommonJS uses Node's `require()` and `module.exports`. `NodeNext` is a TypeScript mode that understands both formats, including Node's package export rules. The `"type": "module"` field in this project's `package.json` makes the ordinary `.ts` source compile to ESM `.js` files. Express works with either format. ESM also supports top-level `await` and naturally imports ESM-only packages.

In `src/index.ts`, the import below resolves to `src/app.ts` during TypeScript checking. After compilation, the same specifier points from `dist/index.js` to `dist/app.js`. Node's native ESM loader requires the file extension on a relative import. Package imports such as `import express from "express"` follow package resolution rules. [TypeScript module resolution reference](https://www.typescriptlang.org/docs/handbook/modules/reference.html#relative-file-path-resolution)

```ts
import { server } from "./app.js";
```

| Approach | Relative imports | Build and runtime |
| --- | --- | --- |
| Native ESM with `NodeNext` (current) | `./app.js` | `tsc` emits files that Node loads directly. |
| CommonJS | `./app` is allowed for `require()` resolution. | TypeScript can still use `import` syntax and emit CommonJS when the project is configured for it. |
| ESM with a bundler | `./app` is allowed with `moduleResolution: "Bundler"`. | A tool such as `tsup` resolves imports and emits code for Node. Type checking can run separately with `tsc --noEmit`. |

Bundler mode changes what TypeScript accepts. The bundled setup also needs a build tool to resolve the extensionless imports before Node runs the output. The current scripts use the native setup above. [TypeScript bundler resolution](https://www.typescriptlang.org/docs/handbook/modules/reference.html#bundler)

## Architecture

### Modular monolith

A modular monolith runs as one backend application and organizes code around product responsibilities. Auth, Users, Events, and Chat can share one HTTP server, one deployment, and a relational database. Module boundaries still matter because they define which code owns a rule and which operations other modules can call. For example, Events owns match capacity, while Chat owns conversation membership and message access.

One deployment keeps local development and operations simple while the product and its boundaries evolve. Express supplies routing and middleware, and the repository can define module boundaries and dependency wiring directly. NestJS would add its own module and dependency injection conventions. Express is sufficient for the current design. Modules should call one another through intentionally exposed operations or business events. For example, Events can announce a successful join and let Chat decide how to update its own membership.

### Module responsibilities

| Module | Owns |
| --- | --- |
| Auth | Sign-up, credential checks, access tokens, refresh sessions, and revocation if supported. |
| Users | Profiles and account updates. Listing every account and deleting other users require explicit administrative authorization. Public responses should use a profile shape that excludes credentials and private account data. |
| Events | Match creation, organizers, capacity, and explicit join and leave operations. It owns the rules for who can participate and when membership changes. |
| Chat | Conversations, group membership, message history, sending messages, and live updates. Membership governs reads, sends, and room subscriptions. |

### Source layout and dependency flow

```text
src/
├── index.ts                              # Reads PORT and starts listening
├── app.ts                                # Creates the Express app and registers routes
└── modules/
    └── auth/                             # Auth work in progress
        ├── auth.module.ts                 # Wires the controller, use cases, and adapters
        ├── presentation/                  # HTTP controller
        ├── application/
        │   ├── use-cases/                 # Sign-up and login workflows
        │   └── ports/                     # Interfaces those workflows depend on
        ├── domain/                        # Zod schema definitions and inferred types
        └── infraestructure/               # Repository, password, and session adapters
```

`infraestructure/` is the directory spelling in the current code. `app.ts` exports the configured Express app, and `index.ts` starts the listener. Keeping those entry points separate makes it possible for HTTP integration tests to import the app directly.

The module layout applies layered architecture and Clean Architecture principles. Layers separate concerns, and source dependencies point toward policy. Controllers call application code, application code uses domain concepts and contracts, and infrastructure implements those contracts. The composition root is where concrete classes are assembled.

| Layer | Question it answers | Example |
| --- | --- | --- |
| Presentation | How does a client request this operation? | An Express controller validates input, calls a use case, and maps its result or error to an HTTP response. A Socket.IO handler is another presentation adapter. The name refers to the external interface and is also commonly called transport or interface. |
| Application | What steps carry out this operation? | A sign-up use case coordinates account lookup, password hashing, and saving the user. These operations are why this layer is also called use cases or application services. |
| Domain | What does this business concept mean and what rules govern it? | A match decides whether it can accept a participant. The current Auth domain files define data shapes with Zod and TypeScript. |
| Infrastructure | How does the app interact with external systems or technical libraries? | The Auth repository currently uses an in-process array that resets on restart. A Prisma adapter can provide database persistence through the same contract. |

### Ports, adapters, repositories, and dependency injection

Ports and Adapters, also called Hexagonal Architecture, describes the application's boundary. A **port** defines an available operation or a capability the application needs. An **adapter** connects that capability to a transport, a database, a library, or another external system.

- An **inbound port** is an operation the application exposes. `LoginUseCase.execute(...)` is an entry point that a controller, command-line tool, or job could call. The concrete use-case class is enough here. Express is the driving adapter that translates requests into calls to it.
- An **outbound port** describes something a use case needs. `AuthRepository` provides user lookup and creation, `PasswordVerifier` provides hashing and verification, and `SessionIssuer` defines token issuance. Their contracts live in `application/ports/auth.ports.ts`. Infrastructure classes and test fakes can implement them.
- The **repository pattern** puts data access behind operations expressed in application terms. `findUserByEmail` can be backed by an array in development or by a database query. A repository contract can also expose an atomic business operation when callers need a concurrency guarantee. Picadito keeps these contracts in the application layer because they describe what use cases need.

**Dependency inversion** is the principle that the use case depends on the contract and the adapter implements it. **Dependency injection** is the technique of providing the adapter from outside the use case. `auth.module.ts` is the composition root for Auth. It assembles the current classes with plain constructors.

```ts
const repository = new AuthRepository();
const passwordVerifier = new PasswordVerifier();
const sessionIssuer = new SessionIssuer();
const login = new LoginUseCase(repository, passwordVerifier, sessionIssuer);
```

A unit test can supply a fake user repository, a verifier with a predictable result, and an issuer that returns a test token. That makes it possible to test application decisions without opening a database connection or invoking a cryptographic library. Create ports at boundaries where they make the contract clearer or the workflow testable. Ordinary utility functions and calls within a layer can use concrete functions directly.

### Where to start a feature

The current organization is one module per business capability and one use case per meaningful operation. Sign-up and login already have separate use cases inside Auth and share a controller and adapters. Refresh, logout, and password reset can follow the same pattern. Each layer grows as a responsibility appears. A simple operation can use a small type or schema as its domain model.

For example, a login increment can start with the requirement that valid credentials return an access token and invalid credentials return a generic `401` response.

1. Define the input and result. Login needs an email and password as input, the stored account ID and password hash internally, and an access token as output.
2. Write the use case and the outbound contracts it needs. Look up the account, verify the password, and issue the token only when the credentials are valid.
3. Exercise the use case with fake adapters. Cover valid credentials, unknown users, and incorrect passwords. With the planned async hashing library, make the password port async and await hashing and verification.
4. Connect concrete adapters in `auth.module.ts` and route the call through the controller. Validate input with Zod, preserve the controller's `this` binding, and map known errors to HTTP responses.
5. Verify the full path through Express. When database persistence is introduced, normalize emails consistently and enforce uniqueness in PostgreSQL. Define which module owns account creation and credential writes so Auth and Users share a clear ownership boundary.

Vertical slices are an alternative inside a module. A slice groups the controller, use case, and schema for one operation in a folder such as `auth/login/`. That can make a complex feature easier to navigate. Picadito currently groups shared controllers and adapters by responsibility. Split a feature into its own folder when its files become easier to work on together, and keep shared logic in one place.

### How much architecture to add

Start with module boundaries, thin controllers, use cases for significant workflows, and repository ports for data access. Apply domain-driven design (DDD) selectively where business rules benefit from explicit names and behavior. A match is an entity because it has a stable identity and changes over time. A match capacity or time range could become a value object when it has validation or behavior worth reusing. Straightforward profile updates can stay simple.

Introduce domain events when another module needs to react to a business change. CQRS (Command Query Responsibility Segregation) uses distinct models for writes and reads and can help when their needs diverge significantly. Event sourcing stores a history of events as the primary record and rebuilds state from it. Both add complexity beyond the current requirements. A modular monolith also keeps deployment and transactions simpler while the design is evolving. Splitting into microservices would add independent deployment, network coordination, and distributed failure handling.

### Runtime, types, and validation

Node.js suits a backend that spends much of its time waiting for network and database I/O. Use asynchronous APIs for expensive operations such as password hashing so they can stay off the main JavaScript thread. The current project pins Node.js 22 in `.nvmrc`. Node.js 24 was proposed for a future upgrade and should be checked against the dependencies and deployment runtime before changing the pin.

TypeScript runs in strict mode, with `noUncheckedIndexedAccess` enabled. Static types catch errors in application code. Zod checks values arriving at runtime from HTTP, Socket.IO, or environment variables. The current Auth schemas provide inferred types, and the controller still needs to parse incoming bodies. When wiring validation, define how clients send dates in JSON and convert them explicitly before applying rules that expect a JavaScript `Date`.

## Data and match participation

The planned PostgreSQL database fits the relationships in Picadito. An event has an organizer and participants. A conversation has members, and each message belongs to a conversation and an author. Foreign keys protect those relationships, and unique constraints can enforce rules such as one membership per user per event. Prisma would supply a typed database client and versioned schema migrations.

### Worked example: joining a football match

Imagine a future `POST /events/:id/join` request. Putting every step in the route would put HTTP parsing, eligibility, and database writes in the same function. Extracting the workflow into a use case lets another transport reuse it. A repository port gives the use case a way to load and update the match. The match itself can own the rules for joining.

The example below shows the domain rule and application contract. It describes a proposed Events module.

```ts
class FootballMatch {
  constructor(
    readonly id: string,
    private readonly capacity: number,
    private readonly status: "open" | "cancelled",
    private readonly participants: Set<string>,
  ) {}

  join(userId: string): void {
    if (this.status !== "open") {
      throw new Error("Match is closed");
    }
    if (this.participants.has(userId)) {
      throw new Error("Player already joined");
    }
    if (this.participants.size >= this.capacity) {
      throw new Error("Match is full");
    }

    this.participants.add(userId);
  }

  participantIds(): string[] {
    return [...this.participants];
  }
}

interface EventRepository {
  // Load current state, apply the change, and commit it as one operation.
  updateForJoin(eventId: string, change: (match: FootballMatch) => void): Promise<void>;
}

class JoinEventUseCase {
  constructor(private readonly events: EventRepository) {}

  async execute(eventId: string, userId: string): Promise<void> {
    await this.events.updateForJoin(eventId, (match) => match.join(userId));
  }
}
```

An Express controller would parse the event ID, take the player ID from the authenticated request, call the use case, and map its outcome to an HTTP response. The domain entity defines which changes are valid. A production repository would load the latest match state and apply the change inside a transaction. An in-memory adapter would let a unit test check the three domain rules independently.

With nine of ten spots taken, two requests can each read nine participants and both decide there is room. Checking eligibility inside an entity protects the in-memory state for that call. PostgreSQL must also protect the rule across requests. One approach is to lock the event row with `SELECT ... FOR UPDATE`, load current membership, apply `join`, and insert the participant before committing. Requests that affect eligibility or capacity must follow the same locking protocol. An atomic conditional update inside a transaction is another option. Use a unique constraint on `(event_id, user_id)` to protect against duplicate membership, and give leaving its own authorization and membership rules.

### Domain events and chat membership

A domain event records a business fact that has already happened. After a join commits, Events can publish `ParticipantJoined` with the event ID and user ID. Chat can consume it to add a participant if match chats are linked to event membership. Notifications could consume the same event to tell the organizer. Events publishes its own business fact through a module boundary, and each consumer owns its response.

Node's `EventEmitter` can demonstrate in-process events for best-effort notifications. It does not persist events, and `emit()` does not await asynchronous listeners. If chat access must change atomically with match participation, coordinate both module operations in one database transaction. If a short delay is acceptable and delivery must survive a crash, use a transactional outbox. That stores an event record in the same transaction as the join. A worker forwards committed records with retries, and an idempotent consumer handles repeated delivery safely.

## Authentication and authorization

Authentication establishes who is making a request. Authorization decides whether that identity may perform the operation, such as joining a conversation or updating another user's account. Apply the same resource-level authorization through HTTP and Socket.IO.

- **Passwords.** The dependency list includes Argon2. Argon2id is the planned option, and bcrypt was considered as an alternative. Store salted password hashes and verify submitted passwords through the hashing library. The password adapter currently throws when asked to hash and uses a placeholder string comparison for verification. Define a public response shape before completing sign-up or login, since the current use cases return objects containing the password field.
- **Access tokens.** The `jsonwebtoken` dependency is present. The session issuer is still a stub. The plan is to issue short-lived signed JWTs and verify their signatures and expiration at protected entry points. A signed token's claims can be read by its holder, so keep passwords and private account data out of them.
- **Refresh sessions.** A refresh token can obtain a new access token without another password prompt. Protect refresh tokens in transit and storage. If the product supports rotation or revocation, persist session metadata such as the user, expiration, revocation time, and a hash of the refresh token. Add a session-listing endpoint only if there is a user-facing need to view or revoke individual sessions.
- **API boundaries.** Validate payloads at entry points, return consistent errors, limit repeated attempts on sensitive endpoints, and configure CORS for the frontend origins that need browser access. Keep database credentials and signing keys out of source control. Keep passwords, hashes, and tokens out of logs. Return tokens through the intended authentication flow and keep passwords and hashes out of response bodies. Use the health endpoint and synthetic data while authentication is under development.

## HTTP and real-time chat

REST is the planned interface for creating and reading conversations, managing or listing participants, and loading paginated message history. Socket.IO handles live messages, typing indicators, and read receipts. It provides events, acknowledgements, reconnection, and rooms over a transport that can use WebSockets or fall back to HTTP long-polling.

For a message sent through Socket.IO, the server would authenticate the connection, validate the payload, and confirm membership. It would derive the sender from the authenticated identity, save the message in PostgreSQL, and acknowledge and broadcast the saved message after the transaction commits. An acknowledgement would mean the server accepted and persisted the message. A read receipt would record a separate action by a recipient. If a REST send endpoint is added, both transports should call the same message use case.

A Socket.IO room is a server-managed group of connections. Use a room per conversation for live broadcasts and check membership before admitting a connection. Update room access when membership changes. Clients can reload persisted history over HTTP after a disconnect to catch up on missed broadcasts.

One backend process can broadcast to its own sockets. With multiple instances, a compatible adapter such as the Socket.IO Redis adapter lets events reach clients connected to other instances. If HTTP long-polling stays enabled, configure sticky sessions so requests for a connection reach the same instance. PostgreSQL remains the durable source of message history. Redis is optional for the initial single-instance deployment.

**Open product decision.** Decide whether accepted match participants automatically join a match chat or whether conversations have independent membership. Automatic membership ties chat access to the event lifecycle, including departures and removals. Independent membership needs its own invitation or join rules. This decision determines how Events and Chat coordinate access changes.

## Logging, API documentation, and tests

- **Logging.** The current server uses `console.log`. Winston was proposed for structured logs and configurable destinations. Pino is another option. Structured logs can include a timestamp, severity, and request or operation ID to help trace failures across HTTP requests and socket events.
- **API documentation.** OpenAPI is the planned machine-readable description of HTTP endpoints, request and response shapes, errors, and authentication. Swagger UI can display that description for developers. Document Socket.IO event names, payloads, acknowledgements, and access rules alongside the HTTP contract.
- **Testing.** Vitest is planned for testing use cases with controlled port implementations. Supertest can exercise the Express app exported by `app.ts`. Once persistence is wired in, integration tests should cover the concurrent last-spot join case against PostgreSQL. Authentication and chat tests should cover invalid input, response fields, authorization, and persistence before acknowledgement. Today the available checks are type checking, a build, and the manual health request above.

## Planned AWS deployment

```text
Web and mobile clients
        |
        | HTTPS and WebSocket connections
        v
Application Load Balancer
        |
        v
Amazon ECS on Fargate
Node.js + Express + Socket.IO
        |
        +--> Amazon RDS for PostgreSQL
        +--> Redis adapter, when running multiple tasks
```

The Application Load Balancer would receive HTTPS traffic and route HTTP and WebSocket connections to the backend. Amazon ECS would run the backend container on Fargate, which supplies the compute without requiring the team to manage the underlying hosts. Amazon RDS would host PostgreSQL as a managed service. The backend owns the schema, migrations, and queries.

A container can serve the HTTP API and hold long-lived Socket.IO connections in the same process. A Lambda-based design would need a separate mechanism to maintain and route persistent client connections. One ECS task is a reasonable starting point for a low-traffic MVP. Add more tasks and cross-instance Socket.IO delivery as traffic and availability needs grow. The Dockerfile and AWS deployment configuration are future work.
