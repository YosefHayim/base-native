import type { DashboardPart } from 'touchmade/dashboard-screen'

interface Dashboard {
  greeting: string
  personName: string
  updatedAt: string
  parts: DashboardPart[]
}

// Sample numbers. Ask your own server here, and give back the same shape.
export async function loadDashboard(): Promise<Dashboard> {
  return {
    greeting: 'Good morning, Noa',
    personName: 'Noa Levi',
    updatedAt: '8:40',
    parts: [
      {
        id: 'sales',
        kind: 'chart',
        title: 'Sales',
        periods: [
          {
            id: 'week',
            label: 'Week',
            amount: '$2,480',
            change: { line: '12% more than last week', trend: 'up' },
            series: [
              {
                name: 'Sales',
                readings: [
                  { label: 'Mon', amount: 280 },
                  { label: 'Tue', amount: 340 },
                  { label: 'Wed', amount: 310 },
                  { label: 'Thu', amount: 420 },
                  { label: 'Fri', amount: 520 },
                  { label: 'Sat', amount: 610 },
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'numbers',
        kind: 'numbers',
        numbers: [
          { id: 'orders', label: 'Orders', amount: '38' },
          { id: 'customers', label: 'New customers', amount: '9' },
        ],
      },
      {
        id: 'tasks',
        kind: 'tasks',
        title: 'To do today',
        tasks: [
          { id: 'pack', title: 'Pack order 1042', line: 'Leaves at 14:00' },
          { id: 'answer', title: 'Answer Ben', line: 'About his invoice' },
        ],
      },
    ],
  }
}

// Tell your own server that a task is done here.
export async function saveTask(_taskId: string, _isDone: boolean) {}
