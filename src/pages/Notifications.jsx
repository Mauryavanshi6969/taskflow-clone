import React from 'react';
import { Card, CardBody } from '../components/ui/Card';

export function Notifications() {
  return (
    <div className="flex-col gap-4 max-w-3xl">
      <h2 className="text-xl font-semibold mb-2">Notifications</h2>
      <Card>
        <CardBody className="p-8 text-center text-muted">
          No new notifications.
        </CardBody>
      </Card>
    </div>
  );
}
