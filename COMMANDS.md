# Build & Run Commands Reference

Quick reference guide for building, opening, and running **Go Boilerplate**.

---

## ⚡ Quick Start with Makefile

| Command | Description |
| :--- | :--- |
| `make build` | Build packaged macOS desktop application (`.app` via Wails) |
| `make open` | Open the built desktop application |
| `make dev` | Start desktop app in development mode with hot-reload |
| `make build-bin` | Compile standalone Go binary |
| `make start-api` | Start Echo REST API server |
| `make db-migrate` | Run database migrations |
| `make clean` | Clean build artifacts |

---

## 🛠️ Manual Terminal Commands

### 1. Wails Desktop Application

```bash
# Build packaged macOS application (.app)
wails build
# (Or using direct path: ~/go/bin/wails build)

# Open the desktop application
open build/bin/go-boilerplate.app
```

### 2. Development Mode (Hot Reload)

```bash
wails dev
```

### 3. Standalone Go Binary & CLI Operations

```bash
# Build standalone binary
go build -o go-boilerplate .

# Launch Desktop GUI (run without arguments)
./go-boilerplate

# Run CLI / Backend Services
./go-boilerplate start public-api   # Start Public REST API (port 8081)
./go-boilerplate db migrate         # Run DB migrations
./go-boilerplate task list          # List background tasks
./go-boilerplate info features      # Inspect feature toggles
```
