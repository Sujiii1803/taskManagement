import React, { useState, useMemo } from "react";
import { useTasks } from "../context/TaskContext";
import { useProjects } from "../context/ProjectContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Plus,
  Filter,
  Grid,
  List,
  Calendar,
  User,
  ArrowUpDown,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Folder
} from "lucide-react";
import TaskModal from "../components/TaskModal";

const TasksPage = () => {
  const { tasks, addTask, updateTask, deleteTask } = useTasks();
  const { projects, teamMembers } = useProjects();

  // Search & Filters State
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [assigneeFilter, setAssigneeFilter] = useState("all");
  const [projectFilter, setProjectFilter] = useState("all");
  
  // Sort State
  const [sortBy, setSortBy] = useState("dueDate-asc");

  // Grid vs List View State
  const [viewMode, setViewMode] = useState("grid"); // 'grid' or 'list'

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null); // Null for create, Task object for edit

  // Helper Maps
  const projectMap = useMemo(() => new Map(projects.map(p => [p.id, p])), [projects]);
  const userMap = useMemo(() => new Map(teamMembers.map(u => [u.id, u])), [teamMembers]);

  // Handle Search and Filter logic
  const filteredTasks = useMemo(() => {
    return tasks
      .filter((task) => {
        const matchesSearch =
          task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          task.description.toLowerCase().includes(searchQuery.toLowerCase());
        
        const tAssigneeId = typeof task.assignee === 'object' ? (task.assignee?._id || task.assignee?.id) : (task.assignee || task.assigneeId);
        const tProjectId = typeof task.projectId === 'object' ? (task.projectId?._id || task.projectId?.id) : task.projectId;

        const matchesStatus = statusFilter === "all" || task.status === statusFilter;
        const matchesPriority = priorityFilter === "all" || task.priority === priorityFilter;
        const matchesAssignee = assigneeFilter === "all" || tAssigneeId === assigneeFilter;
        const matchesProject = projectFilter === "all" || tProjectId === projectFilter;

        return matchesSearch && matchesStatus && matchesPriority && matchesAssignee && matchesProject;
      })
      .sort((a, b) => {
        if (sortBy === "title-asc") return a.title.localeCompare(b.title);
        if (sortBy === "title-desc") return b.title.localeCompare(a.title);
        if (sortBy === "dueDate-asc") return new Date(a.dueDate) - new Date(b.dueDate);
        if (sortBy === "dueDate-desc") return new Date(b.dueDate) - new Date(a.dueDate);
        
        // Priority weight comparison
        const priorityWeight = { high: 3, medium: 2, low: 1 };
        if (sortBy === "priority-desc") return priorityWeight[b.priority] - priorityWeight[a.priority];
        if (sortBy === "priority-asc") return priorityWeight[a.priority] - priorityWeight[b.priority];
        
        return 0;
      });
  }, [tasks, searchQuery, statusFilter, priorityFilter, assigneeFilter, projectFilter, sortBy]);

  // Paginated data slice
  const paginatedTasks = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredTasks.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredTasks, currentPage]);

  const totalPages = Math.ceil(filteredTasks.length / itemsPerPage);

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // Modal actions
  const handleOpenCreateModal = () => {
    setSelectedTask(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (task) => {
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  const handleModalSubmit = (data) => {
    if (selectedTask) {
      updateTask(selectedTask.id, data);
    } else {
      addTask(data);
    }
    // Reset page to 1 on create/edit in case results count changed
    setCurrentPage(1);
  };

  const handleDeleteClick = (id) => {
    if (window.confirm("Are you sure you want to delete this task?")) {
      deleteTask(id);
      setCurrentPage(1);
    }
  };

  const getPriorityBadge = (prio) => {
    const styles = {
      high: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/30",
      medium: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/30",
      low: "bg-zinc-50 text-zinc-700 border-zinc-200 dark:bg-zinc-800/40 dark:text-zinc-400 dark:border-zinc-800"
    };
    return (
      <span className={`inline-flex items-center rounded-lg border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${styles[prio] || styles.low}`}>
        {prio}
      </span>
    );
  };

  const getStatusBadge = (status) => {
    const styles = {
      todo: "bg-slate-100 text-slate-800 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
      "in-progress": "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900/30",
      review: "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/20 dark:text-purple-400 dark:border-purple-900/30",
      completed: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30"
    };
    return (
      <span className={`inline-flex items-center rounded-lg border px-2 py-0.5 text-[10px] font-semibold ${styles[status]}`}>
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
            Tasks
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Manage, filter, sort and create new items inside your workflow pipeline.
          </p>
        </div>
        <button
          onClick={handleOpenCreateModal}
          className="inline-flex h-10 items-center justify-center rounded-xl bg-brand-600 px-4 text-xs font-semibold text-white transition hover:bg-brand-700 shadow-md shadow-brand-500/10"
        >
          <Plus className="mr-2 h-4 w-4" /> Create Task
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="glass-card p-4 rounded-2xl space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              placeholder="Search tasks by title or description..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50/50 pl-10 pr-4 text-xs outline-none transition focus:border-brand-500 focus:bg-white dark:border-zinc-800 dark:bg-zinc-900/50 dark:focus:border-brand-500"
            />
          </div>

          {/* Sort selector */}
          <div className="relative w-full md:w-48">
            <ArrowUpDown className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50/50 pl-10 pr-3 text-xs outline-none transition focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <option value="dueDate-asc">Due Date: Soonest</option>
              <option value="dueDate-desc">Due Date: Latest</option>
              <option value="priority-desc">Priority: High to Low</option>
              <option value="priority-asc">Priority: Low to High</option>
              <option value="title-asc">Title: A-Z</option>
              <option value="title-desc">Title: Z-A</option>
            </select>
          </div>

          {/* Grid/List View Toggles */}
          <div className="flex rounded-xl bg-zinc-100 p-1 dark:bg-zinc-850 self-start md:self-auto shrink-0 border border-zinc-200/50 dark:border-zinc-800">
            <button
              onClick={() => setViewMode("grid")}
              className={`rounded-lg p-1.5 transition ${viewMode === "grid" ? "bg-white text-brand-600 shadow-sm dark:bg-zinc-900 dark:text-brand-400" : "text-zinc-500"}`}
            >
              <Grid className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`rounded-lg p-1.5 transition ${viewMode === "list" ? "bg-white text-brand-600 shadow-sm dark:bg-zinc-900 dark:text-brand-400" : "text-zinc-500"}`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Multi-Filters Grid */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 pt-1.5 border-t border-zinc-100 dark:border-zinc-800/60">
          {/* Filter Status */}
          <div className="space-y-1">
            <span className="text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase">Status</span>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="h-8.5 w-full rounded-xl border border-zinc-200 bg-zinc-50/20 px-3 text-xs outline-none focus:border-brand-500 dark:border-zinc-850 dark:bg-zinc-900"
            >
              <option value="all">All Statuses</option>
              <option value="todo">Todo</option>
              <option value="in-progress">In Progress</option>
              <option value="review">Review</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          {/* Filter Priority */}
          <div className="space-y-1">
            <span className="text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase">Priority</span>
            <select
              value={priorityFilter}
              onChange={(e) => {
                setPriorityFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="h-8.5 w-full rounded-xl border border-zinc-200 bg-zinc-50/20 px-3 text-xs outline-none focus:border-brand-500 dark:border-zinc-850 dark:bg-zinc-900"
            >
              <option value="all">All Priorities</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          {/* Filter Project */}
          <div className="space-y-1">
            <span className="text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase">Project</span>
            <select
              value={projectFilter}
              onChange={(e) => {
                setProjectFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="h-8.5 w-full rounded-xl border border-zinc-200 bg-zinc-50/20 px-3 text-xs outline-none focus:border-brand-500 dark:border-zinc-850 dark:bg-zinc-900"
            >
              <option value="all">All Projects</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* Filter Assignee */}
          <div className="space-y-1">
            <span className="text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase">Assignee</span>
            <select
              value={assigneeFilter}
              onChange={(e) => {
                setAssigneeFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="h-8.5 w-full rounded-xl border border-zinc-200 bg-zinc-50/20 px-3 text-xs outline-none focus:border-brand-500 dark:border-zinc-850 dark:bg-zinc-900"
            >
              <option value="all">All Team Members</option>
              {teamMembers.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Task List/Grid Area */}
      <div className="min-h-[25rem]">
        {filteredTasks.length === 0 ? (
          <div className="glass-card py-16 text-center rounded-2xl">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              No tasks found matching your filter combinations.
            </p>
            <button
              onClick={handleOpenCreateModal}
              className="mt-4 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
            >
              Create New Task
            </button>
          </div>
        ) : viewMode === "grid" ? (
          /* Grid View Layout */
          <motion.div
            layout
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            <AnimatePresence mode="popLayout">
              {paginatedTasks.map((task) => {
                const tAssigneeId = typeof task.assignee === 'object' ? (task.assignee?._id || task.assignee?.id) : (task.assignee || task.assigneeId);
                const tProjectId = typeof task.projectId === 'object' ? (task.projectId?._id || task.projectId?.id) : task.projectId;
                
                const assignedUser = typeof task.assignee === 'object' ? task.assignee : userMap.get(tAssigneeId);
                const assignedProj = typeof task.projectId === 'object' ? { name: task.projectId.title, ...task.projectId } : projectMap.get(tProjectId);
                return (
                  <motion.div
                    layout
                    key={task.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="glass-card p-5 rounded-2xl flex flex-col justify-between h-56 relative group"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        {getPriorityBadge(task.priority)}
                        {getStatusBadge(task.status)}
                      </div>
                      <h4 className="text-sm font-bold text-zinc-950 dark:text-white line-clamp-1">
                        {task.title}
                      </h4>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-3">
                        {task.description || "No description provided."}
                      </p>
                    </div>

                    <div className="mt-4 pt-3.5 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                      {/* Project Tag */}
                      <span className="flex items-center text-[10px] text-zinc-400 font-medium">
                        <Folder className="mr-1 h-3.5 w-3.5 shrink-0" />
                        {assignedProj ? assignedProj.name.slice(0, 15) : "Unassigned"}
                      </span>

                      {/* User Info & Actions */}
                      <div className="flex items-center space-x-2">
                        {assignedUser && (
                          <img
                            src={assignedUser.avatar}
                            alt={assignedUser.name}
                            title={assignedUser.name}
                            className="h-6 w-6 rounded-full object-cover ring-2 ring-white dark:ring-zinc-900"
                          />
                        )}
                        <div className="flex opacity-0 group-hover:opacity-100 transition-opacity pl-2 space-x-1.5 border-l border-zinc-200 dark:border-zinc-850">
                          <button
                            onClick={() => handleOpenEditModal(task)}
                            className="rounded p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-950 dark:hover:bg-zinc-800 dark:hover:text-white"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteClick(task.id)}
                            className="rounded p-1 text-zinc-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/20"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        ) : (
          /* List View Layout */
          <div className="glass-card overflow-hidden rounded-2xl border border-zinc-200/60 dark:border-zinc-800">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-zinc-100 bg-zinc-50/50 dark:border-zinc-800 dark:bg-zinc-900/30 font-semibold text-zinc-500 dark:text-zinc-400">
                    <th className="px-5 py-3">Task</th>
                    <th className="px-4 py-3">Project</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Priority</th>
                    <th className="px-4 py-3">Due Date</th>
                    <th className="px-4 py-3">Assignee</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
                  {paginatedTasks.map((task) => {
                    const tAssigneeId = typeof task.assignee === 'object' ? (task.assignee?._id || task.assignee?.id) : (task.assignee || task.assigneeId);
                    const tProjectId = typeof task.projectId === 'object' ? (task.projectId?._id || task.projectId?.id) : task.projectId;
                    
                    const assignedUser = typeof task.assignee === 'object' ? task.assignee : userMap.get(tAssigneeId);
                    const assignedProj = typeof task.projectId === 'object' ? { name: task.projectId.title, ...task.projectId } : projectMap.get(tProjectId);
                    return (
                      <tr key={task.id} className="hover:bg-zinc-50/30 dark:hover:bg-zinc-900/10 text-zinc-950 dark:text-zinc-200">
                        <td className="px-5 py-4">
                          <p className="font-semibold">{task.title}</p>
                          <p className="text-[10px] text-zinc-400 line-clamp-1 mt-0.5 max-w-xs">
                            {task.description}
                          </p>
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap text-zinc-500 dark:text-zinc-400">
                          {assignedProj ? assignedProj.name : "None"}
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap">
                          {getStatusBadge(task.status)}
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap">
                          {getPriorityBadge(task.priority)}
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap font-medium text-zinc-600 dark:text-zinc-350">
                          {new Date(task.dueDate).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap">
                          {assignedUser && (
                            <div className="flex items-center space-x-2">
                              <img
                                src={assignedUser.avatar}
                                alt={assignedUser.name}
                                className="h-5 w-5 rounded-full object-cover"
                              />
                              <span>{assignedUser.name}</span>
                            </div>
                          )}
                        </td>
                        <td className="px-5 py-4 text-right whitespace-nowrap">
                          <div className="flex justify-end space-x-1">
                            <button
                              onClick={() => handleOpenEditModal(task)}
                              className="rounded p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-950 dark:hover:bg-zinc-800 dark:hover:text-white"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteClick(task.id)}
                              className="rounded p-1 text-zinc-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/20"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-4 border-t border-zinc-200/50 dark:border-zinc-800">
          <span className="text-xs text-zinc-500">
            Showing Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong> (
            {filteredTasks.length} total tasks)
          </span>
          <div className="flex space-x-1.5">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="rounded-xl border border-zinc-200 bg-white p-2 text-zinc-500 hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-950"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="rounded-xl border border-zinc-200 bg-white p-2 text-zinc-500 hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-950"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Task Modal Trigger */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleModalSubmit}
        task={selectedTask}
        projects={projects}
        teamMembers={teamMembers}
      />
    </div>
  );
};

export default TasksPage;
