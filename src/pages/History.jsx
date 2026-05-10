import React from 'react';
import { Card, CardBody } from '../components/ui/Card';
import { useData } from '../contexts/DataContext';

export function History() {
  const { history } = useData();

  return (
    <div className="flex-col gap-4 max-w-3xl">
      <h2 className="text-xl font-semibold mb-2">Activity History</h2>
      {history.length === 0 ? (
        <div className="text-muted">No activity history found.</div>
      ) : (
        history.map(item => (
          <Card key={item.id}>
            <CardBody className="p-4 flex justify-between items-center">
              <div className="flex-col gap-1">
                <div className="font-medium">
                  <span className={item.action === 'Deleted' ? 'text-danger' : 'text-success'}>
                    {item.action}
                  </span>{' '}
                  {item.entityType}: {item.entityName}
                </div>
                <div className="text-sm text-muted">
                  by {item.user || 'Unknown User'}
                </div>
              </div>
              <div className="text-xs text-muted">
                {new Date(item.timestamp).toLocaleString()}
              </div>
            </CardBody>
          </Card>
        ))
      )}
    </div>
  );
}
