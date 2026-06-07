import React, { useMemo, useState, useEffect } from "react";
import apiServices from "../services/apiServices";
import { useTasks } from "../context/TaskContext";
import { useProjects } from "../context/ProjectContext";
import { motion } from "framer-motion";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from "recharts";
import { CheckSquare, AlertCircle, Clock, Award, Activity } from "lucide-react";

const Dashboard = () => {
  const { tasks, activities } = useTasks();
  const { projects, teamMembers } = useProjects();

  const [apiStats, setApiStats] = useState(null);
  const [apiTrends, setApiTrends] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const [metricsRes, trendsRes] = await Promise.all([
          apiServices.getDashboardMetrics(),
          apiServices.getTrends()
        ]);
        setApiStats(metricsRes.data.data.metrics);
        setApiTrends(trendsRes.data.data.trends);
      } catch (error) {
        console.error("Failed to load analytics from API", error);
      }
    };
    fetchAnalytics();
  }, [tasks]); // Refetch if tasks change

  // Dynamic statistics calculations, fallbacks to Context if API fails
  const stats = useMemo(() => {
    if (apiStats) {
      return {
        total: apiStats.totalTasks,
        completed: apiStats.completedTasks,
        pending: apiStats.inProgressTasks + apiStats.todoTasks, // Assuming pending includes todo
        overdue: 0, // Backend doesn't compute overdue currently, fallback to UI logic below if needed
        productivityScore: apiStats.totalTasks > 0 ? Math.round((apiStats.completedTasks / apiStats.totalTasks) * 100) : 0
      };
    }
    
    // Fallback logic
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === "completed").length;
    const pending = tasks.filter((t) => t.status !== "completed" && t.status !== "review").length;
    const inReview = tasks.filter((t) => t.status === "review").length;
    
    // Check if task is not completed, and its due date is in the past compared to today (June 5, 2026)
    const today = new Date("2026-06-05T08:30:00Z");
    const overdue = tasks.filter(
      (t) => t.status !== "completed" && new Date(t.dueDate) < today
    ).length;

    // Productivity score formula: percent of completed + review tasks over total
    const productivityScore = total > 0 ? Math.round(((completed + inReview * 0.5) / total) * 100) : 0;

    return {
      total,
      completed,
      pending: pending + inReview,
      overdue,
      productivityScore
    };
  }, [tasks, apiStats]);

  // Chart 1: Task Completion Trend (Using API if available, else mocked)
  const completionTrendData = apiTrends || [
    { name: "Mon", completed: 3 },
    { name: "Tue", completed: 4 },
    { name: "Wed", completed: 6 },
    { name: "Thu", completed: 8 },
    { name: "Fri", completed: 10 }
  ];

  // Chart 2: Weekly Productivity output (based on completed tasks complexity/priority points)
  const weeklyProductivityData = [
    { name: "Week 1", pts: 25 },
    { name: "Week 2", pts: 40 },
    { name: "Week 3", pts: 35 },
    { name: "Week 4", pts: 55 },
    { name: "Week 5", pts: stats.completed * 8 } // scale dynamically with current completed count
  ];

  // Chart 3: Project Progress (calculates tasks per project dynamically)
  const projectProgressData = useMemo(() => {
    return projects.map((proj) => {
      const projTasks = tasks.filter((t) => {
        const tProjectId = typeof t.projectId === 'object' ? (t.projectId?._id || t.projectId?.id) : t.projectId;
        return tProjectId === proj.id;
      });
      const totalProjTasks = projTasks.length;
      const completedProjTasks = projTasks.filter((t) => t.status === "completed").length;
      const pct = totalProjTasks > 0 ? Math.round((completedProjTasks / totalProjTasks) * 100) : 0;
      return {
        name: proj.name?.length > 18 ? proj.name.slice(0, 15) + "..." : (proj.name || proj.title || "Project"),
        value: pct,
        color: proj.color || "#8b5cf6"
      };
    });
  }, [projects, tasks]);

  // Chart 4: Team Performance (compares completed tasks vs total workloads per user)
  const teamPerformanceData = useMemo(() => {
    return teamMembers.map((member) => {
      const memberTasks = tasks.filter((t) => {
        const tAssigneeId = typeof t.assignee === 'object' ? (t.assignee?._id || t.assignee?.id) : t.assignee;
        return tAssigneeId === member.id;
      });
      const completed = memberTasks.filter((t) => t.status === "completed").length;
      return {
        subject: member.name ? member.name.split(" ")[0] : "User",
        completed: completed * 20, // scale for visual representation
        workload: memberTasks.length * 15,
        fullMark: 100
      };
    });
  }, [teamMembers, tasks]);

  const cards = [
    {
      title: "Total Tasks",
      value: stats.total,
      icon: CheckSquare,
      color: "text-indigo-500 bg-indigo-50 dark:bg-indigo-950/30",
      desc: "Created in this space"
    },
    {
      title: "Completed Tasks",
      value: stats.completed,
      icon: Award,
      color: "text-emerald-500 bg-emerald-50 dark:bg-emerald-950/30",
      desc: `${stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0}% completion rate`
    },
    {
      title: "Pending Tasks",
      value: stats.pending,
      icon: Clock,
      color: "text-amber-500 bg-amber-50 dark:bg-amber-950/30",
      desc: "In progress & in review"
    },
    {
      title: "Overdue Tasks",
      value: stats.overdue,
      icon: AlertCircle,
      color: stats.overdue > 0 ? "text-rose-500 bg-rose-50 dark:bg-rose-950/30" : "text-zinc-500 bg-zinc-50 dark:bg-zinc-800/30",
      desc: "Passed deadline"
    }
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col space-y-2 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-3xl">
            Dashboard
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Real-time insights and task metrics for your active workspaces.
          </p>
        </div>
      </div>

      {/* Grid: Statistical Overview Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.05 }}
              className="glass-card flex items-center justify-between p-5 rounded-2xl"
            >
              <div className="space-y-2">
                <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  {card.title}
                </p>
                <h3 className="text-2xl font-bold text-zinc-950 dark:text-white">
                  {card.value}
                </h3>
                <p className="text-[10px] text-zinc-400 dark:text-zinc-500">
                  {card.desc}
                </p>
              </div>
              <div className={`rounded-xl p-3 ${card.color}`}>
                <Icon className="h-6 w-6" />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Mid Section: Productivity score and Recent Activities */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Productivity Score Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="glass-card p-6 rounded-2xl flex flex-col items-center justify-center text-center lg:col-span-1"
        >
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-white mb-4 self-start">
            Productivity Score
          </h3>
          <div className="relative flex items-center justify-center my-4">
            {/* Custom SVG ring for percentage rendering */}
            <svg className="h-36 w-36 transform -rotate-90">
              <circle
                cx="72"
                cy="72"
                r="64"
                className="stroke-zinc-100 dark:stroke-zinc-800"
                strokeWidth="10"
                fill="transparent"
              />
              <circle
                cx="72"
                cy="72"
                r="64"
                className="stroke-brand-500"
                strokeWidth="10"
                fill="transparent"
                strokeDasharray={402}
                strokeDashoffset={402 - (402 * stats.productivityScore) / 100}
                strokeLinecap="round"
                style={{ transition: "stroke-dashoffset 0.8s ease-in-out" }}
              />
            </svg>
            <div className="absolute text-center">
              <span className="text-3xl font-extrabold text-zinc-950 dark:text-white">
                {stats.productivityScore}%
              </span>
              <p className="text-[10px] text-zinc-400 dark:text-zinc-500 uppercase font-semibold mt-0.5">
                Efficiency
              </p>
            </div>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2 px-2">
            Based on completed tasks weight. Keep resolving tasks on time to maintain optimal efficiency!
          </p>
        </motion.div>

        {/* Live Recent Activities Log */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="glass-card p-6 rounded-2xl lg:col-span-2 flex flex-col"
        >
          <div className="flex items-center justify-between border-b border-zinc-100 pb-3 dark:border-zinc-800">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-white flex items-center">
              <Activity className="h-4.5 w-4.5 text-brand-500 mr-2 shrink-0 animate-pulse" />
              Workspace Activities
            </h3>
            <span className="text-[10px] text-zinc-400 dark:text-zinc-500 font-medium">
              Real-time update feed
            </span>
          </div>

          <div className="mt-4 flex-1 space-y-4 overflow-y-auto max-h-[17rem] pr-2">
            {activities.map((act) => (
              <div key={act.id} className="flex items-start space-x-3 text-xs">
                <div className="mt-0.5 h-2 w-2 rounded-full bg-brand-500 shrink-0" />
                <div className="flex-1 space-y-1">
                  <p className="text-zinc-700 dark:text-zinc-300">
                    <strong className="font-semibold text-zinc-950 dark:text-white">
                      {act.userName}
                    </strong>{" "}
                    {act.action}{" "}
                    <span className="italic font-medium text-brand-600 dark:text-brand-400">
                      "{act.target}"
                    </span>
                  </p>
                  <span className="text-[10px] text-zinc-400 dark:text-zinc-500">
                    {new Date(act.timestamp).toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
            {activities.length === 0 && (
              <div className="flex h-full items-center justify-center text-zinc-400 text-xs py-8">
                No recent actions recorded.
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Grid: Recharts Widgets */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Chart 1: Task Completion Trend */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="glass-card p-6 rounded-2xl h-80 flex flex-col"
        >
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-white mb-4">
            Task Completion Trend
          </h3>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={completionTrendData} margin={{ left: -25, right: 10, bottom: 0, top: 5 }}>
                <defs>
                  <linearGradient id="colorComp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4e4e7" className="dark:stroke-zinc-800" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} stroke="#888888" />
                <YAxis tick={{ fontSize: 10 }} stroke="#888888" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(0, 0, 0, 0.8)",
                    border: "none",
                    borderRadius: "8px",
                    color: "#fff",
                    fontSize: "11px"
                  }}
                />
                <Area type="monotone" dataKey="completed" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorComp)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Chart 2: Weekly Productivity */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="glass-card p-6 rounded-2xl h-80 flex flex-col"
        >
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-white mb-4">
            Weekly Productivity Output (Score Points)
          </h3>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyProductivityData} margin={{ left: -25, right: 10, bottom: 0, top: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4e4e7" className="dark:stroke-zinc-800" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} stroke="#888888" />
                <YAxis tick={{ fontSize: 10 }} stroke="#888888" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(0, 0, 0, 0.8)",
                    border: "none",
                    borderRadius: "8px",
                    color: "#fff",
                    fontSize: "11px"
                  }}
                />
                <Bar dataKey="pts" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Chart 3: Project Completion Progress */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="glass-card p-6 rounded-2xl h-80 flex flex-col"
        >
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-white mb-4">
            Project Completion Progress (%)
          </h3>
          <div className="flex-1 min-h-0 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={projectProgressData}
                  cx="50%"
                  cy="45%"
                  innerRadius={55}
                  outerRadius={75}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {projectProgressData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => `${value}% Completed`}
                  contentStyle={{
                    backgroundColor: "rgba(0, 0, 0, 0.8)",
                    border: "none",
                    borderRadius: "8px",
                    color: "#fff",
                    fontSize: "11px"
                  }}
                />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  iconSize={10}
                  iconType="circle"
                  wrapperStyle={{ fontSize: "10px" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Chart 4: Team Performance */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.4 }}
          className="glass-card p-6 rounded-2xl h-80 flex flex-col"
        >
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-white mb-4">
            Team Workload & Output Comparison
          </h3>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={teamPerformanceData}>
                <PolarGrid stroke="#e4e4e7" className="dark:stroke-zinc-800" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: "#888" }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 8 }} />
                <Radar name="Completed Load" dataKey="completed" stroke="#10b981" fill="#10b981" fillOpacity={0.3} />
                <Radar name="Assigned Tasks" dataKey="workload" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(0, 0, 0, 0.8)",
                    border: "none",
                    borderRadius: "8px",
                    color: "#fff",
                    fontSize: "11px"
                  }}
                />
                <Legend iconSize={10} wrapperStyle={{ fontSize: "10px" }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
