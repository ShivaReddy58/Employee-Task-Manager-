import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import {
  fetchEmployees,
  fetchTasks,
  isOverdue,
  TASK_STATUSES,
  TASK_PRIORITIES,
  updateTaskStatus,
  updateTaskPriority,
  deleteTask,
  type TaskStatus,
  type TaskPriority,
} from "@/lib/taskflow";

export const Route = createFileRoute("/tasks")({
  head: () => ({
    meta: [
      { title: "Tasks – TaskFlow" },
      { name: "description", content: "View and manage all tasks." },
    ],
  }),
  component: TasksPage,
});

function priorityClass(p: string) {
  if (p === "High") return "bg-red-100 text-red-700 border-red-200";
  if (p === "Medium") return "bg-amber-100 text-amber-700 border-amber-200";
  return "bg-slate-100 text-slate-700 border-slate-200";
}

function TasksPage() {
  const qc = useQueryClient();
  const tasks = useQuery({ queryKey: ["tasks"], queryFn: fetchTasks });
  const employees = useQuery({ queryKey: ["employees"], queryFn: fetchEmployees });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");

  const employeesById = useMemo(
    () => new Map((employees.data ?? []).map((e) => [e.id, e.name])),
    [employees.data],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (tasks.data ?? []).filter((t) => {
      if (statusFilter !== "all" && t.status !== statusFilter) return false;
      if (priorityFilter !== "all" && t.priority !== priorityFilter) return false;
      if (!q) return true;
      const empName = t.employee_id ? employeesById.get(t.employee_id) ?? "" : "";
      return (
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        empName.toLowerCase().includes(q)
      );
    });
  }, [tasks.data, search, statusFilter, priorityFilter, employeesById]);

  const updateStatusMutation = useMutation({
    mutationFn: async (vars: { id: string; status: TaskStatus }) => {
      await updateTaskStatus(vars.id, vars.status);
    },
    onSuccess: () => {
      toast.success("Status updated");
      qc.invalidateQueries({ queryKey: ["tasks"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const updatePriorityMutation = useMutation({
    mutationFn: async (vars: { id: string; priority: TaskPriority }) => {
      await updateTaskPriority(vars.id, vars.priority);
    },
    onSuccess: () => {
      toast.success("Priority updated");
      qc.invalidateQueries({ queryKey: ["tasks"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteTaskMutation = useMutation({
    mutationFn: async (id: string) => {
      await deleteTask(id);
    },
    onSuccess: () => {
      toast.success("Task deleted");
      qc.invalidateQueries({ queryKey: ["tasks"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Tasks</h1>
        <p className="text-sm text-muted-foreground">
          All assigned tasks. Showing {filtered.length} of {tasks.data?.length ?? 0}.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto_auto]">
            <Input
              placeholder="Search by title, description or employee..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="sm:w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                {TASK_STATUSES.map((s) => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="sm:w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priorities</SelectItem>
                {TASK_PRIORITIES.map((p) => (
                  <SelectItem key={p} value={p}>{p}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">All Tasks</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Task</TableHead>
                  <TableHead>Employee</TableHead>
                  <TableHead className="w-36">Priority</TableHead>
                  <TableHead className="w-32">Due</TableHead>
                  <TableHead className="w-44">Status</TableHead>
                  <TableHead className="w-24 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tasks.isLoading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground">
                      Loading...
                    </TableCell>
                  </TableRow>
                ) : filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground">
                      No tasks match your filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((t) => {
                    const overdueRow = isOverdue(t);
                    return (
                      <TableRow key={t.id}>
                        <TableCell className="font-medium">
                          <div>{t.title}</div>
                          {t.description && (
                            <div className="text-xs text-muted-foreground">{t.description}</div>
                          )}
                        </TableCell>
                        <TableCell>
                          {t.employee_id
                            ? employeesById.get(t.employee_id) ?? "—"
                            : "Unassigned"}
                        </TableCell>
                        <TableCell>
                          <Select
                            value={t.priority}
                            onValueChange={(v) =>
                              updatePriorityMutation.mutate({ id: t.id, priority: v as TaskPriority })
                            }
                          >
                            <SelectTrigger className="h-8">
                              <Badge variant="outline" className={priorityClass(t.priority)}>
                                {t.priority}
                              </Badge>
                            </SelectTrigger>
                            <SelectContent>
                              {TASK_PRIORITIES.map((p) => (
                                <SelectItem key={p} value={p}>{p}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell className={overdueRow ? "text-red-600 font-medium" : ""}>
                          {t.due_date ? new Date(t.due_date).toLocaleDateString() : "—"}
                          {overdueRow && <div className="text-xs">overdue</div>}
                        </TableCell>
                        <TableCell>
                          <Select
                            value={t.status}
                            onValueChange={(v) =>
                              updateStatusMutation.mutate({ id: t.id, status: v as TaskStatus })
                            }
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {TASK_STATUSES.map((s) => (
                                <SelectItem key={s} value={s}>{s}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              if (confirm("Delete this task?")) deleteTaskMutation.mutate(t.id);
                            }}
                          >
                            Delete
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
