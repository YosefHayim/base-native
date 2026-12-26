import { PaginationNumbered } from 'base-native/pagination'

import copy from '@/copy/pagination.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const pageLabels = [copy.pageOne, copy.pageTwo, copy.pageThree, copy.pageTen]

export const paginationPlayground = createPlayground({
  control: PaginationNumbered,
  apiRows: copy.api,
  importsByPath: { 'base-native/pagination': { PaginationNumbered } },
  start: (
    <PaginationNumbered
      currentLabel={copy.pageTwo}
      framed={false}
      nextLabel={copy.next}
      onPageChange={changesSetting('currentLabel')}
      pageLabels={pageLabels}
      previousLabel={copy.previous}
      showBreak={true}
    />
  ),
  kinds: { currentLabel: { type: 'choice', choices: pageLabels } },
  isWide: true,
})
