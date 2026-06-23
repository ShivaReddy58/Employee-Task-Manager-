# TaskFlow – Employee Task Management

Build the app inside this TanStack Start project using Lovable Cloud (Postgres) as the backend, keeping the UI faithful to the spec: clean, white background, blue primary, cards/tables/forms, no animations, no dark mode.

## Stack mapping (vs original MERN spec)
- React.js → already here (React 19 + TanStack Router)
- Express/Node REST APIs → TanStack `createServerFn` (same role, type-safe)
- MongoDB → Lovable Cloud Postgres (`employees`, `tasks` tables)
- Axios → `useServerFn` + TanStack Query
- React Router → TanStack Router file routes
- CSS → Tailwind utility classes with semantic tokens (blue primary, white bg)

No authentication (matches the spec — single internal admin tool). Tables stay readable to the app via permissive policies suitable for an internal prototype.

## Database (migration)
```text
employees(id uuid pk, name text, email text unique, created_at timestamptz)
tasks(id uuid pk, title text, description text, employee_id uuid fk → employees(id) on delete set null,
      status text check in ('Pending','In Progress','Completed') default 'Pending',
      created_at timestamptz)
```
GRANTs to `anon` + `authenticated`; RLS enabled with permissive policies (prototype scope).

## Routes / Pages
- `/` Dashboard — 4 stat cards (Total Employees, Total Tasks, Completed, Pending) + Recent Tasks table (latest 5)
- `/employees` — Add Employee form (Name, Email) + Employees table with Delete
- `/create-task` — Task Title, Description, Assign Employee dropdown, Status dropdown, Create button
- `/tasks` — All tasks table: Title, Employee Name, Status (editable select), Actions (Delete)
- Shared `Navbar` in `__root.tsx` with links: Dashboard, Employees, Create Task, Tasks

## Server functions (`src/lib/taskflow.functions.ts`)
- `listEmployees`, `createEmployee({name,email})`, `deleteEmployee({id})`
- `listTasks` (joins employee name), `listRecentTasks`, `getStats`
- `createTask({title,description,employeeId,status})`
- `updateTaskStatus({id,status})`, `deleteTask({id})`

Loaders use `queryClient.ensureQueryData`; mutations via `useMutation` + `useServerFn`, invalidating relevant keys. Each route defines `errorComponent` and `notFoundComponent`.

## UI
- shadcn `Card`, `Table`, `Input`, `Label`, `Button`, `Select`, `Textarea`
- White page background, blue primary token, neutral borders, generous spacing
- Responsive (stack cards on mobile, horizontal scroll for tables)
- No animations, no dark mode toggle

## Out of scope
- Auth/login, file uploads, edit-employee, edit-task-details (status edit only per spec), email notifications.

After approval I'll enable Lovable Cloud, run the migration, and build the pages.