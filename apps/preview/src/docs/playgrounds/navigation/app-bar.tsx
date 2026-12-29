import { AppBar, type AppBarCommand } from 'touchmade/app-bar'

import copy from '@/copy/app-bar.json'

import { createPlayground } from '@/docs/playground-section/playground'

const commands: AppBarCommand[] = [
  {
    name: 'search',
    icon: 'search',
    label: copy.search,
    disabled: false,
    onPress: null,
  },
  {
    name: 'add',
    icon: 'plus',
    label: copy.add,
    disabled: false,
    onPress: null,
  },
  {
    name: 'more',
    icon: 'ellipsis',
    label: copy.more,
    disabled: false,
    onPress: null,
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
