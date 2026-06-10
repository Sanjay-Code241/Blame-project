# Blame-project

A high-performance full-stack web application built with a robust **Go (Golang)** backend REST API and a modern, modular **React** frontend engineered with **TypeScript** and bundled using **Vite**.

---

## 🚀 Architecture Overview

The application follows a clean decoupling of frontend (Client) and backend (Server) services to ensure scalability, type safety, and quick execution.

### 🏢 System Design & Structure
```text
├── .vscode/             # Editor configuration configurations
├── app/                 # Frontend client application (Vite + React + TS)
│   ├── pages/           # Application views (Home, Login dashboards)
│   ├── utils/           # Shared core components, helper providers, and modules
│   │   ├── charts/      # Analytics visualization rendering engines (LineChart)
│   │   ├── modals/      # Contextual interface overlays (CreateModal, TokenModal)
│   │   └── ApiProvider  # Central axios/fetch request orchestrator for endpoint consumption
│   ├── App.tsx          # Client routing and component layout entry point
│   └── Main.tsx         # DOM mounting element
├── server/              # High-performance Go backend API
│   └── api/             # REST API business logic, handlers, and routes
│       └── api.go       # Core routing engine and engine handlers
├── go.mod & go.sum      # Go module management and secure dependency trees
├── package.json         # Node.js project manifests and configuration scripts
├── pnpm-lock.yaml       # Fast, deterministic node package structure locking
└── nodemon.json         # Automated backend execution monitoring for real-time compilation
