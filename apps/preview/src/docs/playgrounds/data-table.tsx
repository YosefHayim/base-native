import { DataTable } from 'base-native/data-table'

import copy from '@/copy/data-table.json'

import { createPlayground } from '../playground-section/playground'

export const dataTablePlayground = createPlayground({
  control: DataTable,
  apiRows: copy.api,
  importsByPath: { 'base-native/data-table': { DataTable } },
  start: (
    <DataTable
      columns={[
        { id: 'customer', heading: copy.customer, pinned: true },
        { id: 'status', heading: copy.status, kind: 'choice' },
        { id: 'amount', heading: copy.amount, kind: 'number' },
      ]}
      label={copy.showcaseTitle}
      pageSize={3}
      rows={[
        {
          id: 'INV-4001',
          customer: 'Alder & Finch',
          status: 'Paid',
          amount: 1240,
        },
        { id: 'INV-4002', customer: 'Casa Moreno', status: 'Open', amount: 86 },
        {
          id: 'INV-4003',
          customer: 'Fjord Outfitters',
          status: 'Overdue',
          amount: 415,
        },
        {
          id: 'INV-4004',
          customer: 'Juniper Hotels',
          status: 'Paid',
          amount: 2310,
        },
      ]}
      selectable
      showSearch
      status="ready"
    />
  ),
  kinds: {
    height: { type: 'number', least: 160, most: 640, step: 40 },
    pageSize: { type: 'number', least: 1, most: 4, step: 1 },
  },
  dataTypes: { columns: 'DataTableColumn<(typeof rows)[number]>[]' },
  leavesOut: ['page', 'defaultPage', 'rowCount', 'server'],
  isWide: true,
})
