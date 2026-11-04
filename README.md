# Go Boilerplate

> Modern, production-ready hybrid boilerplate uniting **RESTful API Backend (Echo v4 + GORM + Cobra CLI)** with **Native Desktop Application (Wails v2 + React 19 + Mantine v9)**.

---

## 🚀 Key Features

- **Hybrid Runtime**: Automatically detects invocation mode:
  - No arguments (or via Wails): Launches native desktop application.
  - With CLI arguments (`start`, `db`, `task`, `info`): Executes Cobra CLI commands.
- **Backend Architecture**:
  - Web Framework: [Echo v4](https://echo.labstack.com/) with complete middleware suite (CORS, Gzip, Auth, RequestID, Logger, Timeout).
  - ORM & Migrations: [GORM](https://gorm.io/) (SQLite, MySQL, PostgreSQL) with [Gormigrate v2](https://github.com/go-gormigrate/gormigrate).
  - CLI Engine: [Cobra](https://github.com/spf13/cobra) + [Viper](https://github.com/spf13/viper) for dynamic configs, flags & `.env` handling.
  - Task Runner: Modular background task runner system.
- **Frontend / Desktop UI**:
  - [Wails v2](https://wails.io/): Lightweight, performant Go desktop framework.
  - React 19 + TypeScript + [Vite](https://vitejs.dev/).
  - [Mantine v9](https://mantine.dev/): `@mantine/core`, `@mantine/form`, `@mantine/hooks`.
  - [Tailwind CSS v4](https://tailwindcss.com/) with native macOS frameless draggable titlebar.

---

## 📂 Project Structure

```text
├── app.go             # Wails backend bridge & runtime methods
├── main.go            # Entry point (Hybrid: Wails Desktop & Cobra CLI)
├── wails.json         # Wails v2 project configuration
├── cmd/               # CLI commands (Cobra)
│   ├── root.go        # Base command & persistent global flags
│   ├── start/         # Service runners (public-api, protected-api, hidden-api, watcher)
│   ├── db/            # Database management (migrate, rollback, seed, create, drop)
│   ├── task/          # Background tasks (list, exec)
│   └── info/          # Inspect env, features, and route tables
├── pkg/               # Core backend packages
│   ├── api/           # Handlers, routers & middlewares
│   ├── clients/       # Database (dbc), Redis, Logger, HTTP Client
│   ├── config/        # Environment vars, feature flags, configuration
│   ├── db/            # Migrations, models, seeds
│   ├── proc/          # Business workflows connecting CLI & services
│   └── tasks/         # Background task definitions
└── frontend/          # React 19 Desktop application
    ├── src/           # App.tsx (Index view), theme.ts, index.css
    ├── wailsjs/       # Auto-generated Wails TS/JS bindings
    └── package.json   # Mantine, React, Tailwind, Vite
```

---

## 🛠️ Getting Started

### 1. Prerequisites
- Go `>= 1.22` (recommended `1.26+`)
- Node.js & `pnpm`
- [Wails CLI v2](https://wails.io/docs/gettingstarted/installation) (`go install github.com/wailsapp/wails/v2/cmd/wails@latest`)

### 2. Environment Configuration
```bash
cp .env.sample .env
```

### 3. Desktop Application (Wails)
```bash
# Development mode with hot-reload
wails dev

# Or build & open packaged desktop app (.app on macOS)
make build
make open
```

### 4. CLI & RESTful API Backend
```bash
# Display help and available commands
go run . --help

# Start Public REST API (default port 8081)
go run . start public-api

# Start all HTTP servers (Public, Protected, Hidden)
go run . start

# Run database migrations
go run . db migrate

# Seed initial database data
go run . db seed

# List registered background tasks
go run . task list

# Execute a background task
go run . task exec myFirstTask

# Inspect environment and feature flags
go run . info features
```

### 5. Packaging
```bash
# Build native desktop package
wails build
```

---

## 📄 License
MIT License.
