import { Breadcrumb } from 'touchmade/breadcrumb'

import copy from '@/copy/breadcrumb.json'

import { createPlayground } from '@/docs/playground-section/playground'

const crumbs = [
  { id: 'home', label: copy.homeFolder.label },
  { id: 'house', label: 'House', detail: '3 folders' },
  { id: 'renovation', label: 'Renovation', detail: '26 files' },
  { id: 'kitchen', label: 'Kitchen', detail: '14 files' },
  { id: 'quotes', label: 'Quotes', detail: '3 files' },
]

const phoneWidth = { width: 280 }

export const breadcrumbPlayground = createPlayground({
  control: Breadcrumb,
  apiRows: copy.api,
  importsByPath: { 'touchmade/breadcrumb': { Breadcrumb } },
  start: <Breadcrumb crumbs={crumbs} style={phoneWidth} />,
})
