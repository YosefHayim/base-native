import { ToggleGroup, ToggleGroupItem } from 'touchmade/toggle-group'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import copy from './words.json'

export const toggleGroupPlayground = createPlayground({
  control: ToggleGroup,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/toggle-group': { ToggleGroup, ToggleGroupItem },
  },
  start: (
    <ToggleGroup
      type="single"
      value="left"
      label={copy.sideLabel}
      onValueChange={changesSetting('value')}
      variant="outline"
      spacing={0}
    >
      <ToggleGroupItem value="left">{copy.left}</ToggleGroupItem>
      <ToggleGroupItem value="center">{copy.center}</ToggleGroupItem>
      <ToggleGroupItem value="right">{copy.right}</ToggleGroupItem>
    </ToggleGroup>
  ),
  leavesOut: ['type'],
  kinds: { spacing: { type: 'number', least: 0, most: 16, step: 4 } },
})
