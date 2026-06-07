import React, { useMemo, useState } from "react";
import { useProjects } from "../context/ProjectContext";
import { useTasks } from "../context/TaskContext";
import { motion, AnimatePresence } from "framer-motion";
import { Users, Mail, Shield, Award, Plus, X, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";

const generateMockId = () => `user-${Date.now()}`;
const generateAvatar = () => `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random()*1000000)}?auto=format&fit=crop&w=150&h=150&q=80`;
const generateProductivity = () => Math.floor(Math.random() * 20) + 80;
const generateDate = () => new Date().toISOString().split("T")[0];

const TeamPage = () => {
  const { teamMembers, addTeamMember, deleteTeamMember } = useProjects();
  const { tasks } = useTasks();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null); // for detail drawer / modal

  const { register, handleSubmit, formState: { errors } } = useForm();

  // Aggregate user task stats dynamically
  const userStats = useMemo(() => {
    const map = {};
    teamMembers.forEach((member) => {
      const assigned = tasks.filter((t) => t.assigneeId === member.id);
      const completed = assigned.filter((t) => t.status === "completed").length;
      const active = assigned.length - completed;

      map[member.id] = {
        total: assigned.length,
        completed,
        active
      };
    });
    return map;
  }, [teamMembers, tasks]);

  const onAddMemberSubmit = (data) => {
    // Simulated add team member action
    const newMember = {
      id: generateMockId(),
      ...data,
      avatar: generateAvatar(),
      workload: 0,
      productivity: generateProductivity(),
      joinedDate: generateDate()
    };
    
    addTeamMember(newMember);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-3xl">
            Team Directory
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Analyze workloads, performance scores, and member profiles.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex h-10 items-center justify-center rounded-xl bg-brand-600 px-4 text-xs font-semibold text-white transition hover:bg-brand-700 shadow-md shadow-brand-500/10"
        >
          <Plus className="mr-2 h-4 w-4" /> Add Member
        </button>
      </div>

      {/* Grid: Member Cards */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {teamMembers.map((member) => {
          const stats = userStats[member.id] || { total: 0, completed: 0, active: 0 };
          
          return (
            <motion.div
              layout
              key={member.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setSelectedMember(member)}
              className="glass-card p-6 rounded-2xl flex flex-col justify-between hover:shadow-md cursor-pointer transition-shadow h-72 group relative"
            >
              {/* Card Upper */}
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3.5">
                  <img
                    src={member.avatar}
                    alt={member.name}
                    className="h-12 w-12 rounded-full object-cover ring-2 ring-brand-500/15"
                  />
                  <div>
                    <h3 className="text-sm font-bold text-zinc-950 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors leading-snug">
                      {member.name}
                    </h3>
                    <p className="text-[10px] text-zinc-500 dark:text-zinc-400 font-medium mt-0.5">
                      {member.role}
                    </p>
                  </div>
                </div>

                {/* Productivity Badge */}
                <div className="flex items-center space-x-1 rounded-lg bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-450 border border-emerald-250/20">
                  <Award className="h-3 w-3 shrink-0" />
                  <span>{member.productivity}%</span>
                </div>
              </div>

              {/* Card Middle: Profile Details */}
              <div className="space-y-1.5 my-4">
                <span className="flex items-center text-[10px] text-zinc-500 dark:text-zinc-400 font-semibold">
                  <Mail className="mr-2 h-3.5 w-3.5 text-zinc-400" />
                  {member.email}
                </span>
                <span className="flex items-center text-[10px] text-zinc-500 dark:text-zinc-400 font-semibold">
                  <Shield className="mr-2 h-3.5 w-3.5 text-zinc-400" />
                  Joined {new Date(member.joinedDate).toLocaleDateString([], { month: "short", year: "numeric" })}
                </span>
              </div>

              {/* Card Footer: Workload Metrics */}
              <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800/80 grid grid-cols-3 gap-2 text-center">
                <div className="space-y-0.5">
                  <span className="text-[9px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase">Assigned</span>
                  <p className="text-sm font-extrabold text-zinc-900 dark:text-white">{stats.total}</p>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[9px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase">Active</span>
                  <p className="text-sm font-extrabold text-brand-600 dark:text-brand-400">{stats.active}</p>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[9px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase">Resolved</span>
                  <p className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">{stats.completed}</p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Detailed Member Drawer / Overlay */}
      <AnimatePresence>
        {selectedMember && (
          <div className="fixed inset-0 z-50 flex items-center justify-end">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedMember(null)}
              className="fixed inset-0 bg-zinc-950/30 backdrop-blur-xs"
            />
            {/* Drawer */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 20 }}
              className="relative h-full w-full max-w-md border-l border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900 z-10 overflow-y-auto flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between border-b border-zinc-100 pb-4 dark:border-zinc-800">
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-white">Member Profile Details</h3>
                  <button
                    onClick={() => setSelectedMember(null)}
                    className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800"
                  >
                    <X className="h-4.5 w-4.5" />
                  </button>
                </div>

                <div className="mt-6 flex flex-col items-center text-center">
                  <img
                    src={selectedMember.avatar}
                    alt={selectedMember.name}
                    className="h-20 w-20 rounded-full object-cover ring-4 ring-brand-500/10 shadow-lg"
                  />
                  <h2 className="mt-3.5 text-base font-bold text-zinc-950 dark:text-white">{selectedMember.name}</h2>
                  <p className="text-xs text-brand-600 dark:text-brand-400 font-semibold">{selectedMember.role}</p>
                  <p className="text-[10px] text-zinc-400 dark:text-zinc-500 mt-1">{selectedMember.email}</p>
                </div>

                {/* Sub-list: Member tasks */}
                <div className="mt-8">
                  <h4 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider mb-3.5">
                    Currently Assigned Tasks
                  </h4>
                  <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                    {tasks
                      .filter((t) => t.assigneeId === selectedMember.id)
                      .map((task) => (
                        <div
                          key={task.id}
                          className="p-3 bg-zinc-50 rounded-xl border border-zinc-150/60 dark:bg-zinc-950/40 dark:border-zinc-800 flex justify-between items-center text-xs"
                        >
                          <div className="space-y-0.5 max-w-[15rem]">
                            <p className="font-bold text-zinc-950 dark:text-white truncate">{task.title}</p>
                            <p className="text-[10px] text-zinc-400">Due {new Date(task.dueDate).toLocaleDateString()}</p>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-lg text-[9px] font-semibold border ${
                              task.status === "completed"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                                : "bg-blue-50 text-blue-700 border-blue-100"
                            }`}
                          >
                            {task.status.replace("-", " ")}
                          </span>
                        </div>
                      ))}
                    {tasks.filter((t) => t.assigneeId === selectedMember.id).length === 0 && (
                      <p className="text-xs text-zinc-450 text-center py-4">No tasks currently assigned</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-8 border-t border-zinc-100 pt-4 dark:border-zinc-800 flex items-center space-x-3">
                <button
                  onClick={() => setSelectedMember(null)}
                  className="flex-1 rounded-xl bg-zinc-900 py-2.5 text-xs font-bold text-white hover:bg-zinc-850 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-white transition"
                >
                  Close Profile
                </button>
                <button
                  onClick={() => {
                    if (window.confirm(`Remove ${selectedMember.name} from the team?`)) {
                      deleteTeamMember(selectedMember.id);
                      setSelectedMember(null);
                    }
                  }}
                  className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-600 hover:bg-rose-100 hover:text-rose-700 dark:border-rose-900/30 dark:bg-rose-950/20 dark:text-rose-400 dark:hover:bg-rose-900/30 transition flex items-center justify-center"
                  title="Remove Member"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Member Modal */}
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
              className="relative w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900 z-10"
            >
              <div className="flex items-center justify-between border-b border-zinc-100 pb-4 dark:border-zinc-800">
                <h3 className="text-base font-bold text-zinc-900 dark:text-white">Add Team Member</h3>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>

              <form onSubmit={handleSubmit(onAddMemberSubmit)} className="mt-4 space-y-4">
                {/* Full Name */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Full Name</label>
                  <input
                    type="text"
                    placeholder="e.g. John Doe"
                    {...register("name", { required: "Name is required" })}
                    className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-3.5 text-sm outline-none focus:border-brand-500 focus:bg-white dark:border-zinc-800 dark:bg-zinc-900"
                  />
                  {errors.name && <p className="text-[10px] text-red-500 font-semibold">{errors.name.message}</p>}
                </div>

                {/* Email Address */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Email Address</label>
                  <input
                    type="email"
                    placeholder="e.g. john@saascorp.com"
                    {...register("email", {
                      required: "Email is required",
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: "Invalid email"
                      }
                    })}
                    className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-3.5 text-sm outline-none focus:border-brand-500 focus:bg-white dark:border-zinc-800 dark:bg-zinc-900"
                  />
                  {errors.email && <p className="text-[10px] text-red-500 font-semibold">{errors.email.message}</p>}
                </div>

                {/* Job Title / Role */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Job Title / Role</label>
                  <input
                    type="text"
                    placeholder="e.g. Senior Frontend Engineer"
                    {...register("role", { required: "Role is required" })}
                    className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-3.5 text-sm outline-none focus:border-brand-500 focus:bg-white dark:border-zinc-800 dark:bg-zinc-900"
                  />
                  {errors.role && <p className="text-[10px] text-red-500 font-semibold">{errors.role.message}</p>}
                </div>

                <div className="flex items-center justify-end space-x-3 border-t border-zinc-100 pt-4 dark:border-zinc-800">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="rounded-xl border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
                  >
                    Register Member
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

export default TeamPage;
