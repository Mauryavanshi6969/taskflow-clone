import React, { useState } from 'react';
import { Plus, GripVertical, Trash2 } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardBody } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Badge } from '../components/ui/Badge';
import { useData } from '../contexts/DataContext';
import { useAuth } from '../contexts/AuthContext';
import './Tasks.css';

const COLUMNS = ['Todo', 'In Progress', 'Done'];

export function Tasks() {
  const { tasks, projects, addTask, updateTaskStatus, deleteTask } = useData();
  const { user } = useAuth();
  
  const [view, setView] = useState('kanban'); // 'kanban' or 'list'
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', projectId: '', priority: 'Medium', assignee: '' });
  
  const [draggedTask, setDraggedTask] = useState(null);

  const handleDragStart = (e, task) => {
    setDraggedTask(task);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e, status) => {
    e.preventDefault();
    if (draggedTask && draggedTask.status !== status) {
      updateTaskStatus(draggedTask.id, status);
    }
    setDraggedTask(null);
  };

  const handleCreateTask = (e) => {
    e.preventDefault();
    if (!newTask.title || !newTask.projectId) return;
    
    addTask(newTask.projectId, newTask.title, newTask.description, newTask.assignee, newTask.priority);
    setIsModalOpen(false);
    setNewTask({ title: '', description: '', projectId: '', priority: 'Medium', assignee: '' });
  };

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'High': return 'danger';
      case 'Medium': return 'warning';
      case 'Low': return 'success';
      default: return 'default';
    }
  };

  return (
    <div className="flex-col gap-6 h-full">
      <div className="flex justify-between items-center">
        <div className="flex gap-4 items-center">
          <h2 className="text-xl font-semibold">Tasks</h2>
          <div className="flex bg-slate-800 rounded-md overflow-hidden border border-slate-700">
            <button 
              className={`px-3 py-1 text-sm ${view === 'kanban' ? 'bg-primary text-white' : 'text-muted hover:bg-slate-700'}`}
              onClick={() => setView('kanban')}
            >Kanban</button>
            <button 
              className={`px-3 py-1 text-sm ${view === 'list' ? 'bg-primary text-white' : 'text-muted hover:bg-slate-700'}`}
              onClick={() => setView('list')}
            >List</button>
          </div>
        </div>
        {user?.role === 'lead' && (
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus size={16} />
            New Task
          </Button>
        )}
      </div>

      {view === 'kanban' ? (
        <div className="kanban-board">
          {COLUMNS.map(column => (
            <div 
              key={column} 
              className="kanban-column"
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, column)}
            >
              <div className="kanban-header">
                <span>{column}</span>
                <Badge>{tasks.filter(t => t.status === column).length}</Badge>
              </div>
              <div className="kanban-body">
                {tasks.filter(t => t.status === column).map(task => {
                  const project = projects.find(p => p.id === task.projectId);
                  return (
                    <Card 
                      key={task.id} 
                      className="task-card"
                      draggable={user?.role === 'lead' || user?.name === task.assignee}
                      onDragStart={(e) => handleDragStart(e, task)}
                    >
                      <CardBody className="p-4 flex-col gap-3">
                        <div className="flex justify-between items-start">
                          <h4 className="font-medium text-sm">{task.title}</h4>
                          {(user?.role === 'lead' || user?.role === 'admin') && (
                            <button onClick={() => deleteTask(task.id)} className="text-muted hover:text-danger">
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                        {project && <div className="text-xs text-muted">{project.name}</div>}
                        <div className="flex justify-between items-center mt-2">
                          <Badge variant={getPriorityColor(task.priority)}>{task.priority}</Badge>
                          {task.assignee && (
                            <div className="w-6 h-6 rounded-full bg-slate-600 flex items-center justify-center text-xs" title={task.assignee}>
                              {task.assignee.charAt(0).toUpperCase()}
                            </div>
                          )}
                        </div>
                      </CardBody>
                    </Card>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <Card>
          <CardBody>
            <div className="flex-col gap-4">
              {tasks.length === 0 ? (
                <div className="text-muted">No tasks found.</div>
              ) : (
                tasks.map(task => {
                  const project = projects.find(p => p.id === task.projectId);
                  return (
                    <div key={task.id} className="flex justify-between items-center p-3 border border-slate-700 rounded-md hover:bg-slate-800 transition-colors">
                      <div className="flex-col gap-1">
                        <div className="font-medium">{task.title}</div>
                        <div className="text-xs text-muted">
                          {project?.name} • Assigned to: {task.assignee || 'Unassigned'}
                        </div>
                      </div>
                      <div className="flex gap-4 items-center">
                        <Badge variant={getPriorityColor(task.priority)}>{task.priority}</Badge>
                        <Badge>{task.status}</Badge>
                        {(user?.role === 'lead' || user?.role === 'admin') && (
                          <button onClick={() => deleteTask(task.id)} className="text-muted hover:text-danger">
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </CardBody>
        </Card>
      )}

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Create New Task"
      >
        <form onSubmit={handleCreateTask} className="flex-col gap-4">
          <Input 
            label="Task Title" 
            placeholder="e.g. Design Homepage" 
            value={newTask.title}
            onChange={(e) => setNewTask({...newTask, title: e.target.value})}
            required
          />
          <div className="input-wrapper">
            <label className="input-label">Description (optional)</label>
            <textarea 
              className="input-field" 
              rows="3"
              placeholder="Describe the task..."
              value={newTask.description}
              onChange={(e) => setNewTask({...newTask, description: e.target.value})}
            ></textarea>
          </div>
          
          <Select 
            label="Project" 
            value={newTask.projectId}
            onChange={(e) => setNewTask({...newTask, projectId: e.target.value})}
            options={[
              { value: '', label: 'Select a project...' },
              ...projects.map(p => ({ value: p.id, label: p.name }))
            ]}
            required
          />

          <div className="flex gap-4">
            <Select 
              className="flex-1"
              label="Priority" 
              value={newTask.priority}
              onChange={(e) => setNewTask({...newTask, priority: e.target.value})}
              options={[
                { value: 'Low', label: 'Low' },
                { value: 'Medium', label: 'Medium' },
                { value: 'High', label: 'High' }
              ]}
            />
            <Input 
              className="flex-1"
              label="Assignee (Name)" 
              placeholder="e.g. John" 
              value={newTask.assignee}
              onChange={(e) => setNewTask({...newTask, assignee: e.target.value})}
            />
          </div>

          <div className="flex justify-end gap-2 mt-4">
            <Button variant="ghost" type="button" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit">Create Task</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
