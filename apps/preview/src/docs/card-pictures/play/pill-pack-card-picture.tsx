import { StyleSheet } from 'react-native'
import { type PillDose, PillPack } from 'touchmade/pill-pack'

import copy from '@/copy/pill-pack.json'

const AMBER_OIL = '#e8961e'

const doses: PillDose[] = [
  { id: 'mon', label: 'Mon', shape: 'softgel', color: AMBER_OIL },
  { id: 'tue', label: 'Tue', shape: 'softgel', color: AMBER_OIL },
  { id: 'wed', label: 'Wed', state: 'due', shape: 'softgel', color: AMBER_OIL },
  { id: 'thu', label: 'Thu', shape: 'softgel', color: AMBER_OIL },
]

export function PillPackCardPicture() {
  return (
    <PillPack
      columns={4}
      defaultValue={['mon', 'tue']}
      doses={doses}
      label={copy.sampleLabel}
      style={styles.pack}
    />
  )
}

const styles = StyleSheet.create({
  pack: {
    width: 200,
    alignSelf: 'center',
  },
})
