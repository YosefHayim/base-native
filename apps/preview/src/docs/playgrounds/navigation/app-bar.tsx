import { AppBar, type AppBarCommand } from 'touchmade/app-bar'

import copy from '@/copy/app-bar.json'

import { createPlayground } from '@/docs/playground-section/playground'

const commands: AppBarCommand[] = [
  {
    icon: 'search',
    label: copy.search,
  },
  {
    icon: 'plus',
    label: copy.add,
  },
  {
    icon: 'ellipsis',
    label: copy.more,
  },
]

export const appBarPlayground = createPlayground({
  control: AppBar,
  apiRows: copy.api,
  importsByPath: { 'touchmade/app-bar': { AppBar } },
  start: <AppBar title={copy.inboxTitle} commands={commands} />,
  dataTypes: { commands: 'AppBarCommand[]' },
  isWide: true,
})
