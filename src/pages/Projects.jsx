import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardBody, CardFooter } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { useData } from '../contexts/DataContext';
import { useAuth } from '../contexts/AuthContext';

export function Projects() {
  const { projects, addProject, deleteProject, tasks } = useData();
  const { user } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [projectDesc, setProjectDesc] = useState('');

  const handleCreateProject = (e) => {
    e.preventDefault();
    if (!projectName.trim()) return;
    
    addProject(projectName, projectDesc);
    setIsModalOpen(false);
    setProjectName('');
    setProjectDesc('');
  };

  return (
    <div className="flex-col gap-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">All Projects</h2>
        {user?.role === 'lead' && (
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus size={16} />
            New Project
          </Button>
        )}
      </div>

      <div className="grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
        {projects.length === 0 ? (
          <div className="text-muted">No projects found.</div>
        ) : (
          projects.map(project => {
            const projectTasks = tasks.filter(t => t.projectId === project.id);
            const completed = projectTasks.filter(t => t.status === 'Done').length;
            const total = projectTasks.length;
            
            return (
              <Card key={project.id} className="flex-col justify-between">
                <CardHeader className="flex justify-between items-center">
                  <CardTitle>{project.name}</CardTitle>
                  {user?.role === 'lead' && (
                    <button 
                      className="text-muted hover:text-danger"
                      onClick={() => deleteProject(project.id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </CardHeader>
                <CardBody>
                  <p className="text-sm text-muted mb-4">{project.description || 'No description provided.'}</p>
                  <div className="text-sm font-medium mb-1">
                    Progress: {completed} / {total} tasks
                  </div>
                  <div className="progress-track" style={{ height: '6px' }}>
                    <div 
                      className="progress-fill" 
                      style={{ 
                        width: `${total === 0 ? 0 : (completed / total) * 100}%`,
                        backgroundColor: completed === total && total > 0 ? 'var(--color-success)' : 'var(--color-primary)'
                      }}
                    ></div>
                  </div>
                </CardBody>
                <CardFooter>
                  <span className="text-xs text-muted">Created: {new Date(project.createdAt).toLocaleDateString()}</span>
                </CardFooter>
              </Card>
            );
          })
        )}
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Create New Project"
      >
        <form onSubmit={handleCreateProject} className="flex-col gap-4">
          <Input 
            label="Project Name" 
            placeholder="e.g. Website Redesign" 
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            required
          />
          <div className="input-wrapper">
            <label className="input-label">Description (optional)</label>
            <textarea 
              className="input-field" 
              rows="3"
              placeholder="Describe the project..."
              value={projectDesc}
              onChange={(e) => setProjectDesc(e.target.value)}
            ></textarea>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="ghost" type="button" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit">Create Project</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
