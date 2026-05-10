import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../lib/api';
import { useAuth } from './AuthContext';

const DataContext = createContext();

export function DataProvider({ children }) {
  const { user } = useAuth();

  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [history, setHistory] = useState([]);
  const [dataLoading, setDataLoading] = useState(false);

  // ── Fetch all data when a user logs in ──────────────────────────────────────
  const fetchAll = useCallback(async () => {
    if (!user) {
      setProjects([]);
      setTasks([]);
      setHistory([]);
      return;
    }
    setDataLoading(true);
    try {
      const [pRes, tRes, hRes] = await Promise.all([
        api.get('/projects'),
        api.get('/tasks'),
        api.get('/history'),
      ]);
      setProjects(pRes.data);
      setTasks(tRes.data);
      setHistory(hRes.data);
    } catch (err) {
      console.error('Failed to load data:', err.message);
    } finally {
      setDataLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // ── Project Actions ──────────────────────────────────────────────────────────
  const addProject = async (name, description) => {
    try {
      const { data } = await api.post('/projects', { name, description });
      setProjects((prev) => [data, ...prev]);
      // Refresh history
      const hRes = await api.get('/history');
      setHistory(hRes.data);
    } catch (err) {
      console.error('addProject error:', err.message);
    }
  };

  const deleteProject = async (id) => {
    try {
      await api.delete(`/projects/${id}`);
      setProjects((prev) => prev.filter((p) => p.id !== id && p.id !== id.toString()));
      setTasks((prev) => prev.filter((t) => t.projectId !== id && t.projectId !== id.toString()));
      const hRes = await api.get('/history');
      setHistory(hRes.data);
    } catch (err) {
      console.error('deleteProject error:', err.message);
    }
  };

  // ── Task Actions ─────────────────────────────────────────────────────────────
  const addTask = async (projectId, title, description, assignee, priority = 'Medium') => {
    try {
      const { data } = await api.post('/tasks', { projectId, title, description, assignee, priority });
      setTasks((prev) => [data, ...prev]);
      const hRes = await api.get('/history');
      setHistory(hRes.data);
    } catch (err) {
      console.error('addTask error:', err.message);
    }
  };

  const updateTaskStatus = async (id, status) => {
    try {
      const { data } = await api.patch(`/tasks/${id}/status`, { status });
      setTasks((prev) =>
        prev.map((t) => (t.id === id || t.id === id.toString() ? { ...t, status: data.status } : t))
      );
    } catch (err) {
      console.error('updateTaskStatus error:', err.message);
    }
  };

  const deleteTask = async (id) => {
    try {
      await api.delete(`/tasks/${id}`);
      setTasks((prev) => prev.filter((t) => t.id !== id && t.id !== id.toString()));
      const hRes = await api.get('/history');
      setHistory(hRes.data);
    } catch (err) {
      console.error('deleteTask error:', err.message);
    }
  };

  return (
    <DataContext.Provider
      value={{
        projects,
        addProject,
        deleteProject,
        tasks,
        addTask,
        updateTaskStatus,
        deleteTask,
        history,
        dataLoading,
        refetch: fetchAll,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => useContext(DataContext);
