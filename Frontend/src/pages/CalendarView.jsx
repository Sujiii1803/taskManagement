import React, { useState, useMemo } from "react";
import { useTasks } from "../context/TaskContext";
import { useProjects } from "../context/ProjectContext";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Plus, HelpCircle, AlertCircle } from "lucide-react";
import TaskModal from "../components/TaskModal";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const CalendarView = () => {
  const { tasks, addTask, updateTask } = useTasks();
  const { projects, teamMembers } = useProjects();

  // Current viewed Month & Year state (defaults to June 2026)
  const [currentDate, setCurrentDate] = useState(new Date(2026, 5, 1)); // June 2026
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [preselectedDate, setPreselectedDate] = useState("");

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Calendar math Calculations
  const calendarDays = useMemo(() => {
    const firstDayIndex = new Date(year, month, 1).getDay();
    const totalDaysInMonth = new Date(year, month + 1, 0).getDate();
    const totalDaysInPrevMonth = new Date(year, month, 0).getDate();

    const days = [];

    // 1. Previous month trailing days
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const dayVal = totalDaysInPrevMonth - i;
      days.push({
        day: dayVal,
        dateString: `${year}-${String(month).padStart(2, "0")}-${String(dayVal).padStart(2, "0")}`,
        isCurrentMonth: false
      });
    }

    // 2. Current month days
    for (let i = 1; i <= totalDaysInMonth; i++) {
      days.push({
        day: i,
        dateString: `${year}-${String(month + 1).padStart(2, "0")}-${String(i).padStart(2, "0")}`,
        isCurrentMonth: true
      });
    }

    // 3. Next month leading days (fill grid to multiple of 7, up to 42 cells)
    const remainingCells = 42 - days.length;
    for (let i = 1; i <= remainingCells; i++) {
      days.push({
        day: i,
        dateString: `${year}-${String(month + 2).padStart(2, "0")}-${String(i).padStart(2, "0")}`,
        isCurrentMonth: false
      });
    }

    return days;
  }, [year, month]);

  // Navigate months
  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Group tasks by date string (YYYY-MM-DD)
  const tasksByDate = useMemo(() => {
    const map = {};
    tasks.forEach((task) => {
      // Parse ISO dates if needed
      const datePart = task.dueDate.split("T")[0];
      if (!map[datePart]) {
        map[datePart] = [];
      }
      map[datePart].push(task);
    });
    return map;
  }, [tasks]);

  const handleCellClick = (dateString) => {
    setSelectedTask(null);
    setPreselectedDate(dateString);
    setIsModalOpen(true);
  };

  const handleTaskClick = (e, task) => {
    e.stopPropagation(); // Avoid triggering cell click
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  const handleModalSubmit = (data) => {
    if (selectedTask) {
      updateTask(selectedTask.id, data);
    } else {
      addTask({
        ...data,
        dueDate: preselectedDate || data.dueDate
      });
    }
  };

  const getTaskColorClass = (status) => {
    const styles = {
      todo: "bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300",
      "in-progress": "bg-blue-500/10 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400",
      review: "bg-purple-500/10 text-purple-700 dark:bg-purple-950/30 dark:text-purple-400",
      completed: "bg-emerald-500/10 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400"
    };
    return styles[status] || styles.todo;
  };

  return (
    <div className="space-y-6 flex flex-col h-[calc(100vh-8.5rem)]">
      {/* Header Panel */}
      <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0 shrink-0">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-3xl">
            Calendar
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Visual task timeline scheduling. Click a cell to schedule, or click a task pill to edit.
          </p>
        </div>

        {/* Month Selector Buttons */}
        <div className="flex items-center space-x-3 bg-white border border-zinc-200 rounded-xl p-1.5 dark:bg-zinc-950 dark:border-zinc-800">
          <button
            onClick={prevMonth}
            className="rounded-lg p-1 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200 min-w-[7rem] text-center">
            {MONTHS[month]} {year}
          </span>
          <button
            onClick={nextMonth}
            className="rounded-lg p-1 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Calendar Grid Container */}
      <div className="flex-1 min-h-0 glass-card rounded-2xl overflow-hidden flex flex-col">
        {/* Days of the Week Header */}
        <div className="grid grid-cols-7 border-b border-zinc-200 bg-zinc-50/50 text-center py-2.5 font-bold text-[10px] text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/30 uppercase tracking-wider shrink-0">
          {WEEKDAYS.map((day) => (
            <div key={day}>{day}</div>
          ))}
        </div>

        {/* Month Days Grid */}
        <div className="flex-1 grid grid-cols-7 divide-x divide-y divide-zinc-200/60 dark:divide-zinc-800/60 overflow-y-auto select-none">
          {calendarDays.map((cell, idx) => {
            const cellTasks = tasksByDate[cell.dateString] || [];
            // Highlight today (mocked current date June 5, 2026)
            const isToday = cell.dateString === "2026-06-05";

            return (
              <div
                key={idx}
                onClick={() => handleCellClick(cell.dateString)}
                className={`relative flex flex-col justify-between p-2 min-h-[5.5rem] hover:bg-zinc-50/50 dark:hover:bg-zinc-900/20 transition cursor-pointer
                  ${cell.isCurrentMonth ? "bg-white dark:bg-zinc-950" : "bg-zinc-50/30 text-zinc-400 dark:bg-zinc-950/20 dark:text-zinc-600"}
                  ${isToday ? "ring-1 ring-inset ring-brand-500/70 bg-brand-50/5 dark:bg-brand-950/5" : ""}`}
              >
                {/* Day Number badge */}
                <div className="flex justify-between items-center mb-1">
                  <span
                    className={`text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center
                      ${isToday ? "bg-brand-500 text-white shadow-sm" : cell.isCurrentMonth ? "text-zinc-900 dark:text-zinc-250" : "text-zinc-400 dark:text-zinc-650"}`}
                  >
                    {cell.day}
                  </span>
                </div>

                {/* Day Tasks List */}
                <div className="flex-1 space-y-1 overflow-y-auto max-h-[4rem] pr-0.5">
                  {cellTasks.map((task) => (
                    <div
                      key={task.id}
                      onClick={(e) => handleTaskClick(e, task)}
                      className={`text-[9px] font-semibold rounded px-1.5 py-0.5 truncate border border-transparent shadow-sm hover:scale-[1.02] transition-transform ${getTaskColorClass(
                        task.status
                      )}`}
                      title={task.title}
                    >
                      {task.title}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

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

export default CalendarView;
