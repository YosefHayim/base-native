import { InlineCta } from 'base-native/inline-cta'

import copy from '@/copy/inline-cta.json'

import { createPlayground } from '../playground-section/playground'

// Each layout takes its own props, so the panel holds those of the actions layout.
const actionsSettingNames = [
  'title',
  'description',
  'secondaryLabel',
  'primaryLabel',
  'entrance',
]

const actionsRows = copy.api.filter(function isForActions(row) {
  return actionsSettingNames.includes(row.name)
})

export const inlineCtaPlayground = createPlayground({
  control: InlineCta,
  apiRows: actionsRows,
  importsByPath: { 'base-native/inline-cta': { InlineCta } },
  start: (
    <InlineCta
      layout="actions"
      title={copy.actionsTitle}
      description={copy.actionsSupporting}
      secondaryLabel={copy.actionsSecondary}
      primaryLabel={copy.actionsPrimary}
    />
  ),
  isWide: true,
})
