# Bead It!

## Stack
Frontend: Vue 3 + TypeScript + Vite

Backend: FastAPI + Python3 + SQLite3

## Sequence Diagrams

### Visit the index page

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Browser as Web Browser
    participant Server
    participant Database

    User->>Browser: Go to /
    activate Browser
    Browser->>Server: GET /
    activate Server
    Server-->>Browser: Frontend bundle
    Browser->>Server: Create new design (POST /api/design)
    Server->>Server: Generate new_design_id (random URL-safe string)
    Server->>Database: Insert into design table
    Database-->>Server: OK
    Server-->>Browser: new_design_id
    Browser->>Browser: Replace URL with /:new_design_id (full page load)
    Browser->>Server: GET /:new_design_id
    Server-->>Browser: Frontend bundle (again)
    Browser->>Server: GET /api/design/:new_design_id/states
    Server->>Database: Select all from design_state for :new_design_id in chronological order
    Database-->>Server: Empty list (no states yet)
    Server-->>Browser: Empty list
    Browser->>Browser: Create blank design and show it
    Browser->>Server: Save first state (POST /api/design/:new_design_id/states)
    Server->>Database: Insert into design_state, link to :new_design_id
    Database-->>Server: state_id
    Server-->>Browser: state_id

    deactivate Server
    deactivate Browser
```
