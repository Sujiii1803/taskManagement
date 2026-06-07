import React, { useState, useMemo } from "react";
import { useTasks } from "../context/TaskContext";
import { useProjects } from "../context/ProjectContext";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Calendar, User, Folder, Sparkles } from "lucide-react";

const COLUMNS = [
  { id: "todo", label: "Todo", color: "bg-slate-100 dark:bg-zinc-900 border-t-zinc-400 text-zinc-800 dark:text-zinc-300" },
  { id: "in-progress", label: "In Progress", color: "bg-blue-50/40 dark:bg-zinc-900/40 border-t-blue-500 text-blue-900 dark:text-blue-400" },
  { id: "review", label: "Review", color: "bg-purple-50/40 dark:bg-zinc-900/40 border-t-purple-500 text-purple-900 dark:text-purple-400" },
  { id: "completed", label: "Completed", color: "bg-emerald-50/45 dark:bg-zinc-900/40 border-t-emerald-500 text-emerald-900 dark:text-emerald-400" }
];

const KanbanBoard = () => {
  const { tasks, addTask, updateTask, deleteTask } = useTasks();
  const { projects, teamMembers } = useProjects();

  // Dragging states
  const [activeDragId, setActiveDragId] = useState(null);
  const [dragOverCol, setDragOverCol] = useState(null); // Track which column the card is hovering over

  // Quick Add task state per column
  const [quickAddCol, setQuickAddCol] = useState(null); // column id
  const [quickTitle, setQuickTitle] = useState("");

  const projectMap = useMemo(() => new Map(projects.map(p => [p.id, p])), [projects]);
  const userMap = useMemo(() => new Map(teamMembers.map(u => [u.id, u])), [teamMembers]);

  // Drag handlers
  const handleDragStart = (e, taskId) => {
    e.dataTransfer.setData("text/plain", taskId);
    setActiveDragId(taskId);
  };

  const handleDragEnd = () => {
    setActiveDragId(null);
    setDragOverCol(null);
  };

  const handleDragOver = (e, colId) => {
    e.preventDefault();
    if (dragOverCol !== colId) {
      setDragOverCol(colId);
    }
  };

  const handleDrop = (e, colId) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData("text/plain");
    if (taskId) {
      updateTask(taskId, { status: colId });
    }
    setDragOverCol(null);
    setActiveDragId(null);
  };

  // Quick Add submit
  const handleQuickAddSubmit = (e, colId) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;

    addTask({
      title: quickTitle,
      description: "Quick task added via Kanban board.",
      status: colId,
      priority: "medium",
      dueDate: new Date().toISOString().split("T")[0],
      projectId: projects[0]?.id || "",
      assigneeId: teamMembers[0]?.id || ""
    });

    setQuickTitle("");
    setQuickAddCol(null);
  };

  const getPriorityBorder = (priority) => {
    if (priority === "high") return "border-l-rose-500";
    if (priority === "medium") return "border-l-amber-500";
    return "border-l-zinc-300 dark:border-l-zinc-700";
  };

  return (
    <div className="space-y-6 flex flex-col h-[calc(100vh-8.5rem)]">
      {/* Header */}
      <div className="flex flex-col space-y-1 shrink-0">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-3xl">
          Kanban Board
        </h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Drag and drop tasks between lanes to transition task statuses in real-time.
        </p>
      </div>

      {/* Columns Container */}
      <div className="flex-1 overflow-x-auto min-h-0 flex gap-4 pb-4 select-none">
        {COLUMNS.map((col) => {
          const colTasks = tasks.filter((t) => t.status === col.id);
          const isHovered = dragOverCol === col.id;

          return (
            <div
              key={col.id}
              onDragOver={(e) => handleDragOver(e, col.id)}
              onDragLeave={() => setDragOverCol(null)}
              onDrop={(e) => handleDrop(e, col.id)}
              className={`flex flex-col w-72 shrink-0 rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-4 transition-all dark:border-zinc-800/80 dark:bg-zinc-900/20
                ${isHovered ? "ring-2 ring-brand-500/30 bg-brand-50/20 dark:bg-brand-950/10 border-brand-300" : ""}`}
            >
              {/* Column Title and Counter */}
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-zinc-200/50 dark:border-zinc-850">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    {col.label}
                  </span>
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-zinc-200 text-[10px] font-bold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                    {colTasks.length}
                  </span>
                </div>

                {/* Add task shortcut button */}
                <button
                  onClick={() => setQuickAddCol(quickAddCol === col.id ? null : col.id)}
                  className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-200/50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              {/* Quick Add Form */}
              {quickAddCol === col.id && (
                <form
                  onSubmit={(e) => handleQuickAddSubmit(e, col.id)}
                  className="mb-3 rounded-xl border border-zinc-200 bg-white p-2.5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 animate-fadeIn"
                >
                  <input
                    type="text"
                    placeholder="Enter task name..."
                    autoFocus
                    value={quickTitle}
                    onChange={(e) => setQuickTitle(e.target.value)}
                    className="h-8 w-full rounded-lg bg-zinc-50 px-2 text-xs outline-none focus:bg-white focus:ring-1 focus:ring-brand-500 dark:bg-zinc-900 dark:focus:bg-zinc-950"
                  />
                  <div className="mt-2.5 flex items-center justify-end space-x-2">
                    <button
                      type="button"
                      onClick={() => setQuickAddCol(null)}
                      className="rounded-lg px-2.5 py-1 text-[10px] font-semibold text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-900"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-lg bg-brand-600 px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-brand-700"
                    >
                      Add
                    </button>
                  </div>
                </form>
              )}

              {/* Column Tasks List Container */}
              <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                <AnimatePresence initial={false}>
                  {colTasks.map((task) => {
                    const assignedUser = userMap.get(task.assigneeId);
                    const assignedProj = projectMap.get(task.projectId);
                    const isDraggingThis = activeDragId === task.id;

                    return (
                      <motion.div
                        layout
                        key={task.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, task.id)}
                        onDragEnd={handleDragEnd}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        className={`glass-card p-4 rounded-xl border-l-4 ${getPriorityBorder(task.priority)} shadow-sm cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow
                          ${isDraggingThis ? "opacity-30 border-dashed" : ""}`}
                      >
                        <h5 className="text-xs font-bold text-zinc-950 dark:text-white leading-snug line-clamp-2">
                          {task.title}
                        </h5>
                        <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-1.5 line-clamp-2">
                          {task.description}
                        </p>

                        {/* Card metadata row */}
                        <div className="mt-3.5 pt-2.5 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between text-[9px] text-zinc-400">
                          {/* Due Date */}
                          <span className="flex items-center">
                            <Calendar className="mr-0.5 h-3 w-3" />
                            {new Date(task.dueDate).toLocaleDateString([], { month: "short", day: "numeric" })}
                          </span>

                          <div className="flex items-center space-x-1.5">
                            {/* Project Dot */}
                            {assignedProj && (
                              <span
                                className="inline-block h-1.5 w-1.5 rounded-full"
                                style={{ backgroundColor: assignedProj.color }}
                                title={assignedProj.name}
                              />
                            )}
                            {/* Assignee Avatar */}
                            {assignedUser && (
                              <img
                                src={assignedUser.avatar}
                                alt={assignedUser.name}
                                className="h-4 w-4 rounded-full object-cover ring-1 ring-white dark:ring-zinc-900"
                                title={assignedUser.name}
                              />
                            )}
                            {/* Delete Button Shortcut */}
                            <button
                              onClick={() => {
                                if (window.confirm(`Delete "${task.title}"?`)) {
                                  deleteTask(task.id);
                                }
                              }}
                              className="rounded p-0.5 text-zinc-400 hover:text-red-500 transition-colors"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
                {colTasks.length === 0 && (
                  <div className="flex h-24 items-center justify-center border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl text-[10px] text-zinc-400">
                    Drop items here
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default KanbanBoard;
