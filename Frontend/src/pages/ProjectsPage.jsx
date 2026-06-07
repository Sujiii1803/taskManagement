import React, { useState, useMemo } from "react";
import { useProjects } from "../context/ProjectContext";
import { useTasks } from "../context/TaskContext";
import { useForm } from "react-hook-form";
import { motion, AnimatePresence } from "framer-motion";
import { FolderGit2, Plus, Calendar, Users, Edit3, Trash2, X, AlertCircle } from "lucide-react";

const ProjectsPage = () => {
  const { projects, teamMembers, addProject, updateProject, deleteProject } = useProjects();
  const { tasks } = useTasks();

  // Search & Filter State
  const [statusFilter, setStatusFilter] = useState("all");
  
  // Project Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null); // null for create, project obj for edit

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm();

  // Reset/populate form
  const handleOpenCreateModal = () => {
    setEditingProject(null);
    reset({
      name: "",
      description: "",
      status: "planning",
      dueDate: new Date().toISOString().split("T")[0],
      color: "#8b5cf6",
      team: []
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (proj) => {
    setEditingProject(proj);
    reset({
      name: proj.name,
      description: proj.description,
      status: proj.status,
      dueDate: proj.dueDate,
      color: proj.color,
      team: proj.team || []
    });
    setIsModalOpen(true);
  };

  const onFormSubmit = (data) => {
    // Parse team array
    const teamArray = Array.isArray(data.team) ? data.team : [data.team].filter(Boolean);
    const projData = { ...data, team: teamArray };
    
    if (editingProject) {
      updateProject(editingProject.id, projData);
    } else {
      addProject(projData);
    }
    setIsModalOpen(false);
  };

  const handleDeleteClick = (id, name) => {
    if (window.confirm(`Are you sure you want to delete the project "${name}"? All associated tasks will remain but project reference will clear.`)) {
      deleteProject(id);
    }
  };

  // Compute tasks count and progress percentages dynamically per project
  const projectMetrics = useMemo(() => {
    const metrics = {};
    projects.forEach((proj) => {
      const projTasks = tasks.filter((t) => t.projectId === proj.id);
      const total = projTasks.length;
      const completed = projTasks.filter((t) => t.status === "completed").length;
      const progress = total > 0 ? Math.round((completed / total) * 100) : 0;
      metrics[proj.id] = { total, completed, progress };
    });
    return metrics;
  }, [projects, tasks]);

  // Filter projects list
  const filteredProjects = useMemo(() => {
    if (statusFilter === "all") return projects;
    return projects.filter((p) => p.status === statusFilter);
  }, [projects, statusFilter]);

  const getStatusBadge = (status) => {
    const styles = {
      planning: "bg-slate-100 text-slate-800 border-slate-200 dark:bg-zinc-800 dark:text-zinc-350 dark:border-zinc-700",
      "in-progress": "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900/30",
      "on-hold": "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/20 dark:text-rose-450 dark:border-rose-900/30",
      completed: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30"
    };
    return (
      <span className={`inline-flex items-center rounded-lg border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${styles[status]}`}>
        {status.replace("-", " ")}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-3xl">
            Projects
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Group, track and organize project workloads and team metrics.
          </p>
        </div>
        <button
          onClick={handleOpenCreateModal}
          className="inline-flex h-10 items-center justify-center rounded-xl bg-brand-600 px-4 text-xs font-semibold text-white transition hover:bg-brand-700 shadow-md shadow-brand-500/10"
        >
          <Plus className="mr-2 h-4 w-4" /> Create Project
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex space-x-1.5 overflow-x-auto pb-1">
        {["all", "planning", "in-progress", "on-hold", "completed"].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold border transition shrink-0
              ${
                statusFilter === st
                  ? "bg-brand-600 text-white border-brand-600 shadow-sm shadow-brand-500/10"
                  : "bg-white border-zinc-200 text-zinc-600 hover:bg-zinc-50 dark:bg-zinc-950 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-900"
              }`}
          >
            {st.charAt(0).toUpperCase() + st.slice(1).replace("-", " ")}
          </button>
        ))}
      </div>

      {/* Projects Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredProjects.map((proj) => {
          const stats = projectMetrics[proj.id] || { total: 0, completed: 0, progress: 0 };
          const teamList = teamMembers.filter((m) => proj.team?.includes(m.id));

          return (
            <motion.div
              layout
              key={proj.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="glass-card p-6 rounded-2xl flex flex-col justify-between h-72 group relative overflow-hidden"
            >
              {/* Color Accent Indicator Strip */}
              <div
                className="absolute top-0 left-0 right-0 h-1.5"
                style={{ backgroundColor: proj.color || "#8b5cf6" }}
              />

              <div className="space-y-4">
                {/* Status and Actions row */}
                <div className="flex items-center justify-between">
                  {getStatusBadge(proj.status)}
                  <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleOpenEditModal(proj)}
                      className="rounded p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-950 dark:hover:bg-zinc-800 dark:hover:text-white"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteClick(proj.id, proj.name)}
                      className="rounded p-1 text-zinc-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/20"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Info */}
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-zinc-950 dark:text-white leading-snug truncate">
                    {proj.name}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-3">
                    {proj.description || "No description provided."}
                  </p>
                </div>
              </div>

              {/* Progress and Team */}
              <div className="space-y-4 pt-4 border-t border-zinc-100 dark:border-zinc-800/80">
                {/* Progress Bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] font-bold text-zinc-600 dark:text-zinc-400">
                    <span>Progress</span>
                    <span>{stats.progress}% ({stats.completed}/{stats.total} Tasks)</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-550"
                      style={{
                        width: `${stats.progress}%`,
                        backgroundColor: proj.color || "#8b5cf6"
                      }}
                    />
                  </div>
                </div>

                {/* Team Avatars & Deadline */}
                <div className="flex items-center justify-between text-[10px] text-zinc-400 font-semibold">
                  <div className="flex items-center -space-x-1.5 overflow-hidden">
                    {teamList.map((m) => (
                      <img
                        key={m.id}
                        src={m.avatar}
                        alt={m.name}
                        title={`${m.name} (${m.role})`}
                        className="inline-block h-6.5 w-6.5 rounded-full object-cover ring-2 ring-white dark:ring-zinc-900 shrink-0"
                      />
                    ))}
                    {teamList.length === 0 && <span className="text-[10px] text-zinc-400">No team assigned</span>}
                  </div>

                  <span className="flex items-center">
                    <Calendar className="mr-1 h-3.5 w-3.5" />
                    Due {new Date(proj.dueDate).toLocaleDateString([], { month: "short", day: "numeric", year: "2-digit" })}
                  </span>
                </div>
              </div>
            </motion.div>
          );
        })}

        {filteredProjects.length === 0 && (
          <div className="glass-card py-16 text-center rounded-2xl sm:col-span-2 lg:col-span-3">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              No projects match your filter.
            </p>
          </div>
        )}
      </div>

      {/* Project Creation/Edit Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto px-4 py-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="fixed inset-0 bg-zinc-950/40 backdrop-blur-sm"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.25 }}
              className="relative w-full max-w-lg rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900 z-10"
            >
              <div className="flex items-center justify-between border-b border-zinc-100 pb-4 dark:border-zinc-800">
                <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                  {editingProject ? "Edit Project" : "Create New Project"}
                </h3>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>

              <form onSubmit={handleSubmit(onFormSubmit)} className="mt-4 space-y-4">
                {/* Project Name */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Project Name
                  </label>
                  <input
                    type="text"
                    placeholder="Acme Web Portal..."
                    {...register("name", { required: "Project name is required" })}
                    className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-3.5 text-sm outline-none transition focus:border-brand-500 focus:bg-white dark:border-zinc-800 dark:bg-zinc-900/50 dark:focus:border-brand-500"
                  />
                  {errors.name && (
                    <p className="text-[10px] text-red-500 font-semibold">{errors.name.message}</p>
                  )}
                </div>

                {/* Project Description */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Description
                  </label>
                  <textarea
                    placeholder="Project scopes, key deliveries..."
                    rows="3"
                    {...register("description")}
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 p-3 text-sm outline-none transition focus:border-brand-500 focus:bg-white dark:border-zinc-800 dark:bg-zinc-900/50 dark:focus:border-brand-500"
                  />
                </div>

                {/* Status & Deadline Grid */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                      Status
                    </label>
                    <select
                      {...register("status")}
                      className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-3 text-sm outline-none focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-900 dark:focus:border-brand-500"
                    >
                      <option value="planning">Planning</option>
                      <option value="in-progress">In Progress</option>
                      <option value="on-hold">On Hold</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                      Due Date
                    </label>
                    <input
                      type="date"
                      {...register("dueDate", { required: "Deadline is required" })}
                      className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-3.5 text-sm outline-none focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-900 dark:focus:border-brand-500"
                    />
                    {errors.dueDate && (
                      <p className="text-[10px] text-red-500 font-semibold">{errors.dueDate.message}</p>
                    )}
                  </div>

                  {/* Accent Color picker */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                      Theme Accent Color
                    </label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="color"
                        {...register("color")}
                        className="h-10 w-16 rounded-xl border border-zinc-200 p-1 bg-white cursor-pointer dark:border-zinc-800 dark:bg-zinc-900"
                      />
                      <span className="text-xs text-zinc-500">Pick project visual accent</span>
                    </div>
                  </div>
                </div>

                {/* Team checklist */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex items-center">
                    <Users className="mr-1 h-3.5 w-3.5" /> Assign Team Members
                  </label>
                  <div className="grid grid-cols-2 gap-2 max-h-36 overflow-y-auto border border-zinc-200/60 rounded-xl p-3 bg-zinc-50/50 dark:border-zinc-800 dark:bg-zinc-950/40">
                    {teamMembers.map((m) => (
                      <label key={m.id} className="flex items-center space-x-2 text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          value={m.id}
                          {...register("team")}
                          className="rounded border-zinc-300 text-brand-600 focus:ring-brand-500 dark:border-zinc-800 dark:bg-zinc-900"
                        />
                        <span>{m.name}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex items-center justify-end space-x-3 border-t border-zinc-100 pt-4 dark:border-zinc-800">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="rounded-xl border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-900"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700 shadow-md shadow-brand-500/10"
                  >
                    {editingProject ? "Save Project" : "Create Project"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProjectsPage;
