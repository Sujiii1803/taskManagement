import React, { createContext, useContext, useState, useEffect } from "react";
import apiServices from "../services/apiServices";
import { useAuth } from "./AuthContext";
import { toast } from "react-toastify";

const ProjectContext = createContext();

export const ProjectProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  
  const [projects, setProjects] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      fetchData();
    } else {
      setProjects([]);
      setTeamMembers([]);
    }
  }, [isAuthenticated]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [projRes, usersRes] = await Promise.all([
        apiServices.getProjects(),
        apiServices.getUsers().catch(() => ({ data: { data: { users: [] } } })) // Handle non-admins
      ]);

      const fetchedProjects = projRes.data.data.projects.map(p => ({ 
        ...p, 
        id: p._id,
        name: p.title,
        team: p.members
      }));
      setProjects(fetchedProjects);

      if (usersRes.data?.data?.users) {
        const fetchedUsers = usersRes.data.data.users.map(u => ({ ...u, id: u._id }));
        setTeamMembers(fetchedUsers);
      }
    } catch (error) {
      console.error("Failed to fetch project data", error);
    } finally {
      setLoading(false);
    }
  };

  const addProject = async (projectData) => {
    try {
      const payload = {
        ...projectData,
        title: projectData.name,
        members: projectData.team
      };
      const res = await apiServices.createProject(payload);
      const newProj = res.data.data.project;
      newProj.id = newProj._id;
      newProj.name = newProj.title;
      newProj.team = newProj.members;
      setProjects([...projects, newProj]);
      toast.success("Project created!");
      return newProj;
    } catch (error) {
      toast.error("Failed to create project");
      throw error;
    }
  };

  const updateProject = async (id, updatedFields) => {
    try {
      const payload = {
        ...updatedFields,
        ...(updatedFields.name && { title: updatedFields.name }),
        ...(updatedFields.team && { members: updatedFields.team })
      };
      const res = await apiServices.updateProject(id, payload);
      const updatedProj = res.data.data.project;
      updatedProj.id = updatedProj._id;
      updatedProj.name = updatedProj.title;
      updatedProj.team = updatedProj.members;
      
      setProjects(projects.map((proj) => (proj.id === id ? updatedProj : proj)));
      toast.success("Project updated!");
    } catch (error) {
      toast.error("Failed to update project");
      throw error;
    }
  };

  const deleteProject = async (id) => {
    try {
      await apiServices.deleteProject(id);
      setProjects(projects.filter((proj) => proj.id !== id));
      toast.success("Project deleted");
    } catch (error) {
      toast.error("Failed to delete project");
      throw error;
    }
  };

  // Note: Backend user management endpoints like add/delete users might require admin.
  // For TeamPage mockup sake, we'll keep the context functions but they would normally 
  // correspond to a real API user creation or invitation system.
  const addTeamMember = async (memberData) => {
    // Ideally this hits an API to register a user or send invite
    toast.info("User management via API depends on admin access.");
  };

  const updateTeamMember = async (id, updatedFields) => {
    // Admin update user API
  };

  const deleteTeamMember = async (id) => {
    // Admin delete user API
    toast.info("Removing users requires admin API endpoints.");
  };

  return (
    <ProjectContext.Provider
      value={{
        projects,
        teamMembers,
        loading,
        addProject,
        updateProject,
        deleteProject,
        addTeamMember,
        updateTeamMember,
        deleteTeamMember
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
};

export const useProjects = () => {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error("useProjects must be used within a ProjectProvider");
  }
  return context;
};
