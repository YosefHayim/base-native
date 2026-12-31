import { PaginationNumbered } from 'touchmade/pagination'

import copy from '@/copy/pagination.json'

import { createPlayground } from '@/docs/playground-section/playground'

const pageLabels = [copy.pageOne, copy.pageTwo, copy.pageThree, copy.pageTen]

export const paginationPlayground = createPlayground({
  control: PaginationNumbered,
  apiRows: copy.api,
  importsByPath: { 'touchmade/pagination': { PaginationNumbered } },
  start: (
    <PaginationNumbered
      defaultCurrentLabel={copy.pageTwo}
      pageLabels={pageLabels}
      showBreak={true}
    />
  ),
  leavesOut: ['currentLabel'],
  kinds: { defaultCurrentLabel: { type: 'choice', choices: pageLabels } },
  isWide: true,
})
