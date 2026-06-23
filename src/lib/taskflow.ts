import { createServerFn } from "@tanstack/react-start";

export type TaskStatus = "Pending" | "In Progress" | "Completed";
export const TASK_STATUSES: TaskStatus[] = ["Pending", "In Progress", "Completed"];

export type TaskPriority = "Low" | "Medium" | "High";
export const TASK_PRIORITIES: TaskPriority[] = ["Low", "Medium", "High"];

export type Employee = { id: string; name: string; email: string; created_at: string };
export type Task = {
  id: string;
  title: string;
  description: string;
  employee_id: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string | null;
  created_at: string;
};

// ─── SERVER FUNCTIONS FOR MONGODB/SUPABASE ROUTING ───

const fetchEmployeesFn = createServerFn({ method: "GET" }).handler(async () => {
  const { dbFetchEmployees } = await import("./mongodb.server");
  return dbFetchEmployees();
});

const createEmployeeFn = createServerFn({ method: "POST" })
  .validator((d: { name: string; email: string }) => d)
  .handler(async ({ data }) => {
    const { dbCreateEmployee } = await import("./mongodb.server");
    return dbCreateEmployee(data.name, data.email);
  });

const deleteEmployeeFn = createServerFn({ method: "POST" })
  .validator((id: string) => id)
  .handler(async ({ data }) => {
    const { dbDeleteEmployee } = await import("./mongodb.server");
    return dbDeleteEmployee(data);
  });

const fetchTasksFn = createServerFn({ method: "GET" }).handler(async () => {
  const { dbFetchTasks } = await import("./mongodb.server");
  return dbFetchTasks();
});

const createTaskFn = createServerFn({ method: "POST" })
  .validator(
    (d: {
      title: string;
      description: string;
      employee_id: string | null;
      status: TaskStatus;
      priority: TaskPriority;
      due_date: string | null;
    }) => d
  )
  .handler(async ({ data }) => {
    const { dbCreateTask } = await import("./mongodb.server");
    return dbCreateTask(data);
  });

const updateTaskStatusFn = createServerFn({ method: "POST" })
  .validator((d: { id: string; status: TaskStatus }) => d)
  .handler(async ({ data }) => {
    const { dbUpdateTaskStatus } = await import("./mongodb.server");
    return dbUpdateTaskStatus(data.id, data.status);
  });

const updateTaskPriorityFn = createServerFn({ method: "POST" })
  .validator((d: { id: string; priority: TaskPriority }) => d)
  .handler(async ({ data }) => {
    const { dbUpdateTaskPriority } = await import("./mongodb.server");
    return dbUpdateTaskPriority(data.id, data.priority);
  });

const deleteTaskFn = createServerFn({ method: "POST" })
  .validator((id: string) => id)
  .handler(async ({ data }) => {
    const { dbDeleteTask } = await import("./mongodb.server");
    return dbDeleteTask(data);
  });

// ─── CLIENT API EXPORTS ───

export async function fetchEmployees(): Promise<Employee[]> {
  return fetchEmployeesFn();
}

export async function createEmployee(name: string, email: string): Promise<void> {
  await createEmployeeFn({ data: { name, email } });
}

export async function deleteEmployee(id: string): Promise<void> {
  await deleteEmployeeFn({ data: id });
}

export async function fetchTasks(): Promise<Task[]> {
  return fetchTasksFn() as Promise<Task[]>;
}

export async function createTask(task: {
  title: string;
  description: string;
  employee_id: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string | null;
}): Promise<void> {
  await createTaskFn({ data: task });
}

export async function updateTaskStatus(id: string, status: TaskStatus): Promise<void> {
  await updateTaskStatusFn({ data: { id, status } });
}

export async function updateTaskPriority(id: string, priority: TaskPriority): Promise<void> {
  await updateTaskPriorityFn({ data: { id, priority } });
}

export async function deleteTask(id: string): Promise<void> {
  await deleteTaskFn({ data: id });
}

export function isOverdue(t: Pick<Task, "due_date" | "status">) {
  if (!t.due_date || t.status === "Completed") return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(t.due_date) < today;
}
