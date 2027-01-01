import { Checkbox } from 'touchmade/checkbox'
import { MorphButton } from 'touchmade/morph-button'
import { TextField } from 'touchmade/text-field'

import copy from '@/copy/morph-button.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

export const morphButtonPlayground = createPlayground({
  control: MorphButton,
  apiRows: copy.api,
  otherKitParts: [Checkbox, TextField],
  importsByPath: {
    'touchmade/morph-button': { MorphButton },
  },
  start: (
    <MorphButton
      align="center"
      confirmLabel={copy.deleteConfirm}
      description={copy.deleteLine}
      icon="delete"
      label={copy.delete}
      open={false}
      panelWidth={300}
      size="lg"
      variant="destructive"
      onOpenChange={changesSetting('open')}
    />
  ),
  dataTypes: { items: 'MorphButtonItem[]' },
  kinds: { panelWidth: { type: 'number', least: 180, most: 360, step: 10 } },
  leavesOut: ['defaultOpen', 'items', 'children'],
})
