// Mock Data for Task Management Dashboard
// Base date is set around June 2026

export const initialUsers = [
  {
    id: "user-1",
    name: "Sarah Jenkins",
    email: "sarah.j@saascorp.com",
    role: "Project Manager",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80",
    workload: 4,
    productivity: 95,
    joinedDate: "2024-03-12"
  },
  {
    id: "user-2",
    name: "Alex Rivera",
    email: "alex.r@saascorp.com",
    role: "Lead Developer",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80",
    workload: 6,
    productivity: 88,
    joinedDate: "2024-05-18"
  },
  {
    id: "user-3",
    name: "Elena Rostova",
    email: "elena.r@saascorp.com",
    role: "UI/UX Designer",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&h=150&q=80",
    workload: 3,
    productivity: 92,
    joinedDate: "2024-08-01"
  },
  {
    id: "user-4",
    name: "Marcus Chen",
    email: "marcus.c@saascorp.com",
    role: "QA Engineer",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&h=150&q=80",
    workload: 2,
    productivity: 90,
    joinedDate: "2025-01-10"
  },
  {
    id: "user-5",
    name: "David Kim",
    email: "david.k@saascorp.com",
    role: "Frontend Developer",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&h=150&q=80",
    workload: 5,
    productivity: 84,
    joinedDate: "2025-02-15"
  }
];

export const initialProjects = [
  {
    id: "proj-1",
    name: "Acme Web App Redesign",
    description: "Modernizing the customer-facing portal with next-gen layout and responsive UI dashboard.",
    status: "in-progress",
    dueDate: "2026-06-25",
    color: "#8b5cf6", // Violet
    team: ["user-1", "user-3", "user-5"]
  },
  {
    id: "proj-2",
    name: "Database Cloud Migration",
    description: "Migrating legacy on-prem database servers to AWS Aurora Serverless cluster.",
    status: "planning",
    dueDate: "2026-07-15",
    color: "#3b82f6", // Blue
    team: ["user-2", "user-4"]
  },
  {
    id: "proj-3",
    name: "Mobile App v2.0",
    description: "Implementing push notifications, offline support, and biometric login on iOS & Android.",
    status: "in-progress",
    dueDate: "2026-06-30",
    color: "#10b981", // Emerald
    team: ["user-1", "user-2", "user-5"]
  },
  {
    id: "proj-4",
    name: "Security Audit Patching",
    description: "Remediating vulnerabilities found in the external penetration test report.",
    status: "completed",
    dueDate: "2026-05-28",
    color: "#f59e0b", // Amber
    team: ["user-2", "user-4"]
  }
];

export const initialTasks = [
  {
    id: "task-1",
    title: "Create High-Fidelity Wireframes",
    description: "Design mobile and desktop layouts for key dashboards, including light and dark themes.",
    status: "completed",
    priority: "high",
    dueDate: "2026-06-02",
    assigneeId: "user-3",
    projectId: "proj-1",
    createdAt: "2026-05-20"
  },
  {
    id: "task-2",
    title: "Setup Boilerplate & Routing",
    description: "Initialize Vite app, configure React Router v6, folders structure and setup Tailwind CSS custom themes.",
    status: "completed",
    priority: "medium",
    dueDate: "2026-06-04",
    assigneeId: "user-5",
    projectId: "proj-1",
    createdAt: "2026-05-25"
  },
  {
    id: "task-3",
    title: "Integrate Charts & Analytics",
    description: "Implement productivity trend, performance metrics and progress charts using Recharts.",
    status: "in-progress",
    priority: "high",
    dueDate: "2026-06-09",
    assigneeId: "user-5",
    projectId: "proj-1",
    createdAt: "2026-06-01"
  },
  {
    id: "task-4",
    title: "Draft Database Architecture",
    description: "Define the cloud-native schema mapping and primary shards setup for AWS Aurora migration.",
    status: "todo",
    priority: "medium",
    dueDate: "2026-06-18",
    assigneeId: "user-2",
    projectId: "proj-2",
    createdAt: "2026-06-02"
  },
  {
    id: "task-5",
    title: "Resolve Pen-Test Core Vulnerability",
    description: "Fix CSRF issues and SQL injection vectors in legacy auth controller endpoints.",
    status: "completed",
    priority: "high",
    dueDate: "2026-05-27",
    assigneeId: "user-2",
    projectId: "proj-4",
    createdAt: "2026-05-15"
  },
  {
    id: "task-6",
    title: "Implement Biometric Auth Module",
    description: "Research and implement Expo local-authentication hooks for iOS FaceID / Android fingerprint integration.",
    status: "review",
    priority: "high",
    dueDate: "2026-06-07",
    assigneeId: "user-2",
    projectId: "proj-3",
    createdAt: "2026-05-28"
  },
  {
    id: "task-7",
    title: "Write End-to-End Auth Tests",
    description: "Create Cypress spec files covering Sign Up, Login, Multi-factor Verification and Sign Out routes.",
    status: "todo",
    priority: "low",
    dueDate: "2026-06-20",
    assigneeId: "user-4",
    projectId: "proj-3",
    createdAt: "2026-06-03"
  },
  {
    id: "task-8",
    title: "Refactor Theme Provider Context",
    description: "Optimize theme context state switching latency and fix CSS flashing inside system dark preference.",
    status: "in-progress",
    priority: "low",
    dueDate: "2026-06-11",
    assigneeId: "user-3",
    projectId: "proj-1",
    createdAt: "2026-06-03"
  },
  {
    id: "task-9",
    title: "Conduct Security Audit Wrap-up",
    description: "Prepare and compile validation certificates for compliance audit review.",
    status: "completed",
    priority: "medium",
    dueDate: "2026-05-28",
    assigneeId: "user-4",
    projectId: "proj-4",
    createdAt: "2026-05-20"
  },
  {
    id: "task-10",
    title: "Audit AWS IAM Roles Setup",
    description: "Verify security permissions for all cloud service roles, ensuring compliance with least privilege model.",
    status: "todo",
    priority: "medium",
    dueDate: "2026-06-03", // Overdue!
    assigneeId: "user-4",
    projectId: "proj-2",
    createdAt: "2026-05-20"
  }
];

export const initialActivities = [
  {
    id: "act-1",
    userId: "user-5",
    userName: "David Kim",
    action: "completed task",
    target: "Setup Boilerplate & Routing",
    timestamp: "2026-06-04T16:30:00Z"
  },
  {
    id: "act-2",
    userId: "user-2",
    userName: "Alex Rivera",
    action: "moved task to review",
    target: "Implement Biometric Auth Module",
    timestamp: "2026-06-04T10:15:00Z"
  },
  {
    id: "act-3",
    userId: "user-3",
    userName: "Elena Rostova",
    action: "started working on task",
    target: "Refactor Theme Provider Context",
    timestamp: "2026-06-03T14:45:00Z"
  },
  {
    id: "act-4",
    userId: "user-1",
    userName: "Sarah Jenkins",
    action: "created project",
    target: "Database Cloud Migration",
    timestamp: "2026-06-02T09:00:00Z"
  },
  {
    id: "act-5",
    userId: "user-2",
    userName: "Alex Rivera",
    action: "completed task",
    target: "Resolve Pen-Test Core Vulnerability",
    timestamp: "2026-05-27T18:00:00Z"
  }
];
