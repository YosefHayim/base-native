import { SectionFooter } from 'touchmade/section-footer'
import { Stepper } from 'touchmade/stepper'
import { Switch } from 'touchmade/switch'

import copy from '@/copy/section-footer.json'

import {
  changesSettingTo,
  createPlayground,
} from '@/docs/playground-section/playground'

export const sectionFooterPlayground = createPlayground({
  control: SectionFooter,
  apiRows: copy.api,
  otherKitParts: [Stepper, Switch],
  importsByPath: { 'touchmade/section-footer': { SectionFooter } },
  start: (
    <SectionFooter
      changes={[
        { id: 'country', label: copy.country, from: '24', to: '30' },
        { id: 'preorders', label: copy.preorders, to: copy.closed },
      ]}
      note={copy.savedBefore}
      onSave={changesSettingTo('changes', [], 'saveChanges')}
      onUndo={changesSettingTo('changes', [], 'undoChanges')}
    />
  ),
  dataTypes: { changes: 'SectionFooterChange[]' },
  isWide: true,
})
