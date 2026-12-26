import {
  SelectionBar,
  type SelectionBarAction,
} from 'base-native/selection-bar'
import { StyleSheet } from 'react-native'

import copy from '@/copy/selection-bar.json'

const ACTIONS: SelectionBarAction[] = [
  { id: 'share', label: copy.share, icon: 'share' },
  { id: 'move', label: copy.move, icon: 'folder' },
  {
    id: 'delete',
    label: copy.delete,
    icon: 'delete',
    variant: 'destructive',
  },
]

export function SelectionBarSample() {
  return <SelectionBar actions={ACTIONS} count={3} style={looks.sample} />
}

const looks = StyleSheet.create({
  sample: {
    width: 220,
  },
})
