import { SectionHeader } from 'base-native/section-header'

import copy from '@/copy/section-header.json'

import { createPlayground } from '../playground-section/playground'

const layouts = [
  'buttons',
  'search',
  'buttonGroup',
  'buttonsTabs',
  'searchTabs',
  'buttonGroupTabs',
  'label',
]

export const sectionHeaderPlayground = createPlayground({
  control: SectionHeader,
  apiRows: copy.api,
  importsByPath: { 'base-native/section-header': { SectionHeader } },
  start: (
    <SectionHeader
      actions={[
        { id: 'export', label: copy.secondary, variant: 'secondary' },
        { id: 'invite', label: copy.primary, variant: 'primary' },
      ]}
      description={copy.supporting}
      layout="buttons"
      requiredMark={copy.requiredMark}
      search={{ label: copy.searchLabel, placeholder: copy.searchPlaceholder }}
      tabs={[
        { id: 'everyone', label: copy.tabEveryone },
        { id: 'cooks', label: copy.tabCooks },
      ]}
      title={copy.sectionTitle}
    />
  ),
  kinds: { layout: { type: 'choice', choices: layouts } },
  dataTypes: { actions: 'SectionHeaderAction[]' },
  isWide: true,
})
