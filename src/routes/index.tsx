import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { fetchEmployees, fetchTasks, isOverdue } from "@/lib/taskflow";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";
import {
  Users,
  CheckSquare,
  Clock,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Layers,
  ArrowRight,
  TrendingUp,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard – TaskFlow" },
      { name: "description", content: "Overview of employees and task progress." },
    ],
  }),
  component: Dashboard,
});

function statusVariant(status: string) {
  if (status === "Completed") return "default" as const;
  if (status === "In Progress") return "secondary" as const;
  return "outline" as const;
}

function priorityClass(p: string) {
  if (p === "High") return "bg-red-100 text-red-700 border-red-200";
  if (p === "Medium") return "bg-amber-100 text-amber-700 border-amber-200";
  return "bg-slate-100 text-slate-700 border-slate-200";
}

function Dashboard() {
  const employees = useQuery({ queryKey: ["employees"], queryFn: fetchEmployees });
  const tasks = useQuery({ queryKey: ["tasks"], queryFn: fetchTasks });

  const allTasks = tasks.data ?? [];
  const employeesById = new Map((employees.data ?? []).map((e) => [e.id, e.name]));

  const totalEmployees = employees.data?.length ?? 0;
  const totalTasks = allTasks.length;
  const completed = allTasks.filter((t) => t.status === "Completed").length;
  const inProgress = allTasks.filter((t) => t.status === "In Progress").length;
  const pending = allTasks.filter((t) => t.status === "Pending").length;
  const overdue = allTasks.filter(isOverdue).length;
  const recent = allTasks.slice(0, 5);
  const completionPct = totalTasks === 0 ? 0 : Math.round((completed / totalTasks) * 100);

  // Stats definition with custom color properties and icons
  const stats = [
    {
      label: "Total Employees",
      value: totalEmployees,
      icon: <Users size={18} />,
      colorClass: "stat-purple",
    },
    {
      label: "Total Tasks",
      value: totalTasks,
      icon: <CheckSquare size={18} />,
      colorClass: "stat-blue",
    },
    {
      label: "In Progress",
      value: inProgress,
      icon: <Clock size={18} />,
      colorClass: "stat-yellow",
    },
    {
      label: "Completed",
      value: completed,
      icon: <CheckCircle2 size={18} />,
      colorClass: "stat-green",
    },
    {
      label: "Pending",
      value: pending,
      icon: <Layers size={18} />,
      colorClass: "stat-gray",
    },
    {
      label: "Overdue Tasks",
      value: overdue,
      icon: <AlertCircle size={18} />,
      colorClass: overdue > 0 ? "stat-red animate-pulse" : "stat-gray",
    },
  ];

  // Recharts Pie Chart Data: Task Status distribution
  const statusChartData = [
    { name: "Completed", value: completed, color: "oklch(0.65 0.18 160)" },
    { name: "In Progress", value: inProgress, color: "oklch(0.60 0.20 270)" },
    { name: "Pending", value: pending, color: "oklch(0.85 0.08 260)" },
  ].filter((d) => d.value > 0);

  // Recharts Bar Chart Data: Task Priority distribution
  const highPriority = allTasks.filter((t) => t.priority === "High").length;
  const medPriority = allTasks.filter((t) => t.priority === "Medium").length;
  const lowPriority = allTasks.filter((t) => t.priority === "Low").length;

  const priorityChartData = [
    { name: "High", count: highPriority, fill: "oklch(0.55 0.22 25)" },
    { name: "Medium", count: medPriority, fill: "oklch(0.68 0.18 70)" },
    { name: "Low", count: lowPriority, fill: "oklch(0.50 0.05 250)" },
  ];

  return (
    <div className="space-y-8 page-enter">
      {/* Header Title section */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
            Dashboard
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Overview of your team's workload, real-time analytics, and task status.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link to="/tasks">View All Tasks</Link>
          </Button>
          <Button asChild className="shadow-lg shadow-primary/20">
            <Link to="/create-task">+ New Task</Link>
          </Button>
        </div>
      </div>

      {/* Stats Cards grid */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {stats.map((s) => (
          <Card
            key={s.label}
            className={`card border border-border/60 transition-all duration-300 relative overflow-hidden group ${s.colorClass}`}
          >
            {/* Ambient card background glow */}
            <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent pointer-events-none" />
            <CardHeader className="pb-2 pt-4 px-4 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-xs font-semibold text-muted-foreground tracking-wider uppercase">
                {s.label}
              </CardTitle>
              <div className="text-muted-foreground/75 group-hover:scale-110 transition-transform duration-200">
                {s.icon}
              </div>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <div className="text-3xl font-extrabold tracking-tight text-foreground">
                {s.value}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Completion progress bar card */}
      <Card className="border border-border/50 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-primary to-purple-500" />
        <CardContent className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <h2 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                <TrendingUp size={16} className="text-primary" />
                Overall Task Completion
              </h2>
              <p className="text-xs text-muted-foreground">
                {completed} of {totalTasks} tasks completed
              </p>
            </div>
            <span className="text-lg font-bold text-primary bg-primary/10 px-2 py-0.5 rounded">
              {completionPct}%
            </span>
          </div>
          <div className="relative">
            <Progress value={completionPct} className="h-2.5 progress-glowing" />
          </div>
        </CardContent>
      </Card>

      {/* Interactive Charts section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Status Distribution (Pie) */}
        <Card className="border border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold text-foreground">
              Task Status Distribution
            </CardTitle>
          </CardHeader>
          <CardContent className="h-[260px] flex items-center justify-center">
            {statusChartData.length === 0 ? (
              <div className="text-sm text-muted-foreground">No tasks available for statistics.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {statusChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--card)",
                      borderColor: "var(--border)",
                      borderRadius: "0.5rem",
                    }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    height={36}
                    iconType="circle"
                    iconSize={8}
                    formatter={(value) => (
                      <span className="text-xs font-medium text-muted-foreground">{value}</span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Priority Distribution (Bar) */}
        <Card className="border border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold text-foreground">
              Tasks by Priority
            </CardTitle>
          </CardHeader>
          <CardContent className="h-[260px]">
            {totalTasks === 0 ? (
              <div className="text-sm text-muted-foreground h-full flex items-center justify-center">
                No tasks available for statistics.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={priorityChartData} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
                  <XAxis
                    dataKey="name"
                    stroke="currentColor"
                    className="text-muted-foreground text-[10px] font-medium"
                    tickLine={false}
                  />
                  <YAxis
                    stroke="currentColor"
                    className="text-muted-foreground text-[10px] font-medium"
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip
                    cursor={{ fill: "var(--accent)", opacity: 0.15 }}
                    contentStyle={{
                      backgroundColor: "var(--card)",
                      borderColor: "var(--border)",
                      borderRadius: "0.5rem",
                    }}
                  />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={45}>
                    {priorityChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Tasks List */}
      <Card className="border border-border/50 shadow-sm overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between border-b border-border/30 px-6 py-4">
          <CardTitle className="text-base font-semibold text-foreground flex items-center gap-1.5">
            <Calendar size={16} className="text-primary" />
            Recent Tasks List
          </CardTitle>
          <Button variant="ghost" size="sm" asChild className="text-xs gap-1 hover:text-primary">
            <Link to="/tasks">
              All Tasks <ArrowRight size={12} />
            </Link>
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead className="px-6 py-3 text-xs font-semibold uppercase tracking-wider">
                    Task Title
                  </TableHead>
                  <TableHead className="px-6 py-3 text-xs font-semibold uppercase tracking-wider">
                    Employee
                  </TableHead>
                  <TableHead className="px-6 py-3 text-xs font-semibold uppercase tracking-wider">
                    Priority
                  </TableHead>
                  <TableHead className="px-6 py-3 text-xs font-semibold uppercase tracking-wider">
                    Due Date
                  </TableHead>
                  <TableHead className="px-6 py-3 text-xs font-semibold uppercase tracking-wider">
                    Status
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recent.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-sm text-muted-foreground">
                      No tasks created yet. Click "+ New Task" above to get started.
                    </TableCell>
                  </TableRow>
                ) : (
                  recent.map((t) => {
                    const overdueRow = isOverdue(t);
                    return (
                      <TableRow key={t.id} className="hover:bg-muted/15 transition-colors duration-150">
                        <TableCell className="px-6 py-4 font-semibold text-foreground text-sm">
                          {t.title}
                        </TableCell>
                        <TableCell className="px-6 py-4 text-sm text-muted-foreground">
                          {t.employee_id ? employeesById.get(t.employee_id) ?? "—" : "Unassigned"}
                        </TableCell>
                        <TableCell className="px-6 py-4">
                          <Badge variant="outline" className={`px-2 py-0.5 text-[11px] font-semibold ${priorityClass(t.priority)}`}>
                            {t.priority}
                          </Badge>
                        </TableCell>
                        <TableCell className={`px-6 py-4 text-sm ${overdueRow ? "text-red-500 font-semibold" : "text-muted-foreground"}`}>
                          {t.due_date ? new Date(t.due_date).toLocaleDateString() : "—"}
                          {overdueRow && <span className="ml-1 text-[10px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded font-bold uppercase">overdue</span>}
                        </TableCell>
                        <TableCell className="px-6 py-4">
                          <Badge variant={statusVariant(t.status)} className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold flex items-center w-fit gap-1">
                            <span className={`w-1.5 h-1.5 rounded-full ${
                              t.status === "Completed" ? "bg-green-500" :
                              t.status === "In Progress" ? "bg-indigo-500" :
                              "bg-slate-400"
                            }`} />
                            {t.status}
                          </Badge>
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
