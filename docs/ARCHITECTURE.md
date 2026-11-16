# OjekKit Backend Architecture

## Layer Boundaries & Dependency Direction

```text
Hono Route Adapter (src/routes/*)
  -> Domain API Controller (src/server/api/<domain>/*.api.ts)
    -> Authorization Authority (src/server/authorization/authority.ts)
    -> Domain Service (src/server/<domain>/service.ts)
      -> Repository Interface (src/server/<domain>/repository.ts)
        -> Concrete Adapter (Redis / Supabase / OSRM)
```

| Layer | Owns | Must Not Own |
|---|---|---|
| `src/contracts/**` | Shared DTOs, `ApiResult<T>` envelope, pure domain types | Secrets, DB clients, HTTP transport |
| `src/routes/**` | Thin Hono route bindings & Zod middleware | Business logic, direct Redis/Supabase calls |
| `src/server/api/**` | `ApiController` subclasses, input schemas, permission checks, error mapping | Raw SQL, Redis commands |
| `src/server/authorization/**` | Deny-by-default permission catalog, strategies, and `requirePermission()` | HTTP/Hono types |
| `src/server/<domain>/**` | Use-case services, repository interfaces, Redis/Supabase/routing adapters | HTTP status codes or Hono `Context` |

## Authorization Model

Authorization is **deny-by-default**:
- Permissions are defined in `src/server/authorization/catalog.ts`.
- Presets (`passenger`, `driver`, `admin`) expand into explicit permission codes stored in Supabase (`user_permission_grants`).
- Every protected Domain API method calls `requirePermission(userId, "<permission>")` before invoking the service layer.
