Here’s a **clean, paste-ready design doc** for those three sections. It’s written to be quickly understood later without extra context.

---

# 🧱 Architecture

The application follows a **modular, provider-based frontend architecture** built on React and Firebase.

At a high level, the app is structured as:

```text
Global Providers → Router → Protected Routes → Layout → Feature Modules
```

### Core Principles

* **Separation of concerns**

  * Global state (theme, auth) is handled via providers
  * Data access is isolated in services
  * UI is handled in pages and components

* **Single source of truth**

  * Authentication state is managed centrally via `AuthProvider`
  * Theme is managed globally via `ThemeProvider`

* **Protected-first routing**

  * All application routes are protected by default
  * Public access is explicitly defined (e.g. `/login`)

---

### Provider Hierarchy

```text
ThemeProvider
  └── AuthProvider
        └── Router (BrowserRouter)
              └── Routes
```

* **ThemeProvider**

  * Manages global theme (dark/light)
  * Syncs with `localStorage` and DOM

* **AuthProvider**

  * Manages authentication state
  * Exposes user/session globally

---

### Routing Strategy

* Public routes:

  * `/login`

* Protected routes:

  * All other routes are wrapped in `ProtectedRoute`

```text
ProtectedRoute → AppLayout → Feature Pages
```

* Ensures:

  * No UI renders before authentication is validated
  * Unauthorized users cannot access application features

---

### Layout System

* `AppLayout` acts as the main application shell
* Shared across all protected routes

Responsibilities:

* Navigation (sidebar, header)
* Page structure
* Rendering route content via `<Outlet />`

---

### Backend Strategy

* Firebase (Firestore) is used as the primary backend
* The frontend interacts with Firebase **only through service layers**
* No direct database access is allowed in UI components

---

### Access Control (RBAC)

* Role-Based Access Control (RBAC) is part of the system design
* Intended to support:

  * Route-level protection
  * Component-level permissions
* Applies to all user types across the application

---

# 🧩 Modules

The application is organized using a **feature-based (module-based) architecture**.

Each module represents a distinct business domain.

### Current Modules

```text
dashboard
users
roles
invoices
expenses
inventory
orders
logs
settings
auth
```

---

### Module Design Principles

* **Feature isolation**

  * Each module owns its own logic and data access
  * Reduces cross-feature coupling

* **Scalability**

  * New features can be added as independent modules
  * Minimal impact on existing code

* **Domain-driven structure**

  * Modules are based on business functionality, not file type

---

### Module Interaction

* Modules may depend on each other at a **data level** (e.g. users → roles)
* Direct coupling should be minimized
* Shared logic should be extracted to common utilities if needed

---

### Data Flow

```text
UI (pages)
   ↓
Services (module-level)
   ↓
Firebase (Firestore)
```

* Pages never directly interact with Firebase
* All data operations go through services

---

# 📁 Module Folder Structure

Each module follows a **consistent internal structure**.

### Standard Structure

```text
module/
├── pages/
└── services/
```

---

### `pages/`

Contains UI-level code for the module.

Responsibilities:

* Rendering UI
* Handling user interaction
* Managing local component state
* Calling services for data

Rules:

* No direct Firebase or backend calls
* No business logic beyond UI concerns

---

### `services/`

Contains all data access and business logic for the module.

Responsibilities:

* Communicating with Firebase (Firestore)
* Performing CRUD operations
* Normalizing and shaping data
* Applying defaults (e.g. timestamps, status)

Rules:

* No React code (no hooks, no components)
* No UI logic
* Acts as the module’s data layer

---

### Service Conventions

* Standard CRUD naming:

```text
getX
createX
updateX
deleteX
```

* Example:

```text
getUsers
createUser
updateUser
deleteUser
```

---

### Key Architectural Rule

> No Firebase imports are allowed outside of the `services/` layer.

This ensures:

* Clean separation between UI and backend
* Easier future migration away from Firebase if needed
* Better maintainability and testability

---

### Future Extensibility

Modules are designed to expand as needed. Possible future additions:

```text
module/
├── pages/
├── services/
├── hooks/
├── components/
├── types.ts
```

* `hooks/` → reusable state logic (e.g. `useUsers`)
* `components/` → module-specific UI
* `types.ts` → shared TypeScript types

---

### Design Goal

The module structure prioritizes:

* Consistency across features
* Clear boundaries between layers
* Long-term scalability over short-term convenience

---

If you bring this into your next session, you’ll have a **very strong foundation** to extend into:

* hooks layer
* RBAC implementation details
* API abstraction later

When you're ready, I can help you layer the next section cleanly on top of this.
