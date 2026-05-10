import React from 'react';
import { Card, CardHeader, CardTitle, CardBody } from '../components/ui/Card';
import { ProgressBar } from '../components/ui/ProgressBar';
import { useData } from '../contexts/DataContext';

export function Dashboard() {
  const { tasks, projects } = useData();

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'Done').length;
  const inProgressTasks = tasks.filter(t => t.status === 'In Progress').length;
  const todoTasks = tasks.filter(t => t.status === 'Todo').length;

  return (
    <div className="flex-col gap-6">
      <div className="grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
        <Card>
          <CardBody className="flex-col gap-2">
            <span className="text-muted font-semibold text-sm">Total Projects</span>
            <span className="text-xl font-bold">{projects.length}</span>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="flex-col gap-2">
            <span className="text-muted font-semibold text-sm">Total Tasks</span>
            <span className="text-xl font-bold">{totalTasks}</span>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="flex-col gap-2">
            <span className="text-success font-semibold text-sm">Completed Tasks</span>
            <span className="text-xl font-bold">{completedTasks}</span>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Task Progress Overview</CardTitle>
        </CardHeader>
        <CardBody className="flex-col gap-6">
          <ProgressBar 
            label="Completed" 
            value={completedTasks} 
            max={totalTasks || 1} 
            variant="success" 
          />
          <ProgressBar 
            label="In Progress" 
            value={inProgressTasks} 
            max={totalTasks || 1} 
            variant="primary" 
          />
          <ProgressBar 
            label="To Do" 
            value={todoTasks} 
            max={totalTasks || 1} 
            variant="warning" 
          />
        </CardBody>
      </Card>
    </div>
  );
}
