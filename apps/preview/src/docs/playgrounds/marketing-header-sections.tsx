import { MarketingHeaderSection } from 'base-native/marketing-header-sections'

import copy from '@/copy/marketing-header-sections.json'

import { createPlayground } from '../playground-section/playground'

const header = copy.showcase

const headerActions = [
  { id: 'sign-in', label: copy.actionSignIn },
  { id: 'start', label: copy.actionStart, isPrimary: true },
]

const headerTabs = [
  { id: 'overview', label: copy.tabOverview },
  { id: 'features', label: copy.tabFeatures },
]

const headerSearch = {
  label: copy.searchLabel,
  placeholder: copy.searchPlaceholder,
}

// "email.startOverLabel" is a field of email, not a prop of the header.
const rowsOfRealProps = copy.api.filter(function isRealProp(row) {
  return row.name != 'email.startOverLabel'
})

export const marketingHeaderSectionsPlayground = createPlayground({
  control: MarketingHeaderSection,
  apiRows: rowsOfRealProps,
  importsByPath: {
    'base-native/marketing-header-sections': { MarketingHeaderSection },
  },
  start: (
    <MarketingHeaderSection
      align="spaceBetween"
      content="buttons"
      variant="default"
      wordmark={header.wordmark}
      links={header.links}
      actions={headerActions}
      tabs={headerTabs}
      search={headerSearch}
      email={header.email}
    />
  ),
  isWide: true,
})
