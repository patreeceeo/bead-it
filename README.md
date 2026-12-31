# Bead It!

## Stack
Frontend: Vue 3 + TypeScript + Vite

Backend: FastAPI + Python3 + SQLite3

## Sequence Diagrams

### Start a new design

```mermaid
sequenceDiagram
    autonumber
    actor User as Bead Designer
    participant Browser as Web Browser
    participant Server
    participant Database

    User->>Browser: Go to / (or select "New design" in the title dropdown)
    Browser->>Server: GET /
    Server-->>Browser: Frontend bundle
    Browser->>Server: Create new design (POST /api/design)
    Server->>Server: Generate new_design_id (random URL-safe string)
    Server->>Database: Insert into design table
    Database-->>Server: OK
    Server-->>Browser: new_design_id
    Browser->>Browser: Replace URL with /:new_design_id (full page load)
    Note over Browser,Server: Continues in "Open a design"
```

### Open a design

```mermaid
sequenceDiagram
    autonumber
    actor User as Bead Designer
    participant Browser as Web Browser
    participant Server
    participant Database

    User->>Browser: Go to /:design_id (or redirected from "Start a new design")
    Browser->>Server: GET /:design_id
    Server-->>Browser: Frontend bundle
    Browser->>Server: GET /api/design/:design_id
    Server->>Database: Select name from design
    Database-->>Server: name
    Server-->>Browser: name (the title)
    Browser->>Browser: Remember design_id and name in local storage
    Browser->>Server: GET /api/design/:design_id/states
    Server->>Database: Select all from design_state for :design_id in chronological order
    Database-->>Server: List of states (may be empty)
    Server-->>Browser: List of states
    alt No states yet (new design)
        Browser->>Browser: Create blank design and show it
        Browser->>Server: Save first state (POST /api/design/:design_id/states)
        Server->>Database: Insert into design_state, link to :design_id
        Database-->>Server: state_id
        Server-->>Browser: state_id
    else Has saved states
        Browser->>Browser: Restore undo history and show the latest state
    end
```

### Switch to another design

The title is a dropdown of the designs opened in this browser. The list is kept in local storage, not fetched from the server, because anyone who knows a design's ID can edit it.
```mermaid
sequenceDiagram
    autonumber
    actor User as Bead Designer
    participant UI as User Interface
    participant Persistence as Frontend Persistence Layer
    participant Server

    User->>UI: Select another title
    UI->>Persistence: Open design
    Persistence->>Server: Finish any queued requests
    Server-->>Persistence: OK
    Persistence->>Persistence: Go to /:design_id (full page load)
    Note over UI,Server: Continues in "Open a design"
```

### Edit the title and size

The title belongs to the design, so undo doesn't affect it. Width and height are part of the design state, and a change to both is a single undo step.
```mermaid
sequenceDiagram
    autonumber
    actor User as Bead Designer
    participant UI as User Interface
    participant State as Frontend State Layer
    participant Persistence as Frontend Persistence Layer
    participant Server

    User->>UI: Click edit
    UI->>UI: Replace the top line with a form
    User->>UI: Change title, width and height, then save
    UI->>State: Set title and push resized state
    State->>UI: Render new title and size
    State->>Persistence: Queue requests for whatever changed
    Persistence->>Server: Push new design state (POST /api/design/:design_id/states)
    Server-->>Persistence: state_id
    Persistence->>Server: Rename (PATCH /api/design/:design_id)
    Server-->>Persistence: OK
```

### Delete a design

This deletes the design for everyone, along with its undo history.
```mermaid
sequenceDiagram
    autonumber
    actor User as Bead Designer
    participant UI as User Interface
    participant Persistence as Frontend Persistence Layer
    participant Server
    participant Database

    User->>UI: Click delete
    UI->>User: Ask for confirmation
    User->>UI: Confirm
    UI->>Persistence: Delete current design
    Persistence->>Server: Finish any queued requests
    Server-->>Persistence: OK
    Persistence->>Server: DELETE /api/design/:design_id
    Server->>Database: Delete from design (cascades to design_state)
    Database-->>Server: OK
    Server-->>Persistence: OK
    Persistence->>Persistence: Remove design from local storage
    Persistence->>Persistence: Go to another known design, or / if there are none (full page load)
    Note over UI,Server: Continues in "Open a design" or "Start a new design"
```

### Edit a design, then undo

The UI updates immediately. Changes are saved to the server in the background.

A stroke (everything from pressing the pointer to releasing it or leaving the canvas) is a single undo step, and is saved once it ends.
```mermaid
sequenceDiagram
    autonumber
    actor User as Bead Designer
    participant UI as User Interface
    participant State as Frontend State Layer
    participant Persistence as Frontend Persistence Layer
    participant Server

    User->>UI: Press pointer on a bead
    UI->>State: Begin step
    loop For each bead changed by the stroke
        UI->>State: Push state (first change) or replace it (later changes)
        State->>UI: Render latest state
    end
    User->>UI: Release pointer
    UI->>State: End step
    State->>Persistence: Queue request
    Persistence->>Server: Push new design state (POST /api/design/:design_id/states)
    Server-->>Persistence: state_id
    Persistence->>Persistence: push state_id onto a stack
    
    User->>UI: Undo last edit
    UI->>State: Pop state
    State->>UI: Render latest state
    State->>Persistence: Queue request
    Note over Persistence: Requests run one at a time, so the delete waits for the last request to finish
    Persistence->>Persistence: Pop state_id from stack
    Persistence->>Server: Delete state using popped state_id (DELETE /api/design/:design_id/states/:state_id)
    Server-->>Persistence: OK
```
