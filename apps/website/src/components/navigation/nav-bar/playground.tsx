import { NavBar } from 'touchmade/nav-bar'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

export const navBarPlayground = createPlayground({
  control: NavBar,
  apiRows: copy.api,
  importsByPath: { 'touchmade/nav-bar': { NavBar } },
  start: (
    <NavBar
      backLabel={copy.back}
      title={copy.messageTitle}
      trailingLabel={copy.edit}
    />
  ),
  leavesOut: ['largeTitle'],
  kinds: {
    backLabel: { type: 'words' },
    trailingLabel: { type: 'words' },
  },
  isWide: true,
})
