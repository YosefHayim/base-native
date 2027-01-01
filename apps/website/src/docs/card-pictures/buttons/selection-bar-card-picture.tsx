import { StyleSheet } from 'react-native'
import { SelectionBar, type SelectionBarAction } from 'touchmade/selection-bar'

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

export function SelectionBarCardPicture() {
  return <SelectionBar actions={ACTIONS} count={3} style={styles.sample} />
}

const styles = StyleSheet.create({
  sample: {
    width: 220,
  },
})
