import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { SharePanel } from 'touchmade/share-sheet'

import copy from '@/copy/share-sheet.json'

import { giveFace } from '@/docs/example-apps/example-people'

export function ShareSheetCardPicture() {
  return (
    <View aria-hidden={true} inert={true} style={styles.sample}>
      <SharePanel
        people={[
          giveFace({ id: 'noa', name: copy.noa }),
          giveFace({ id: 'omar', name: copy.omar }),
          giveFace({ id: 'maya', name: copy.maya }),
        ]}
        title={copy.recipe}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  sample: {
    width: 230,
    paddingTop: 14,
    paddingBottom: 4,
    paddingStart: 14,
    paddingEnd: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: design.radiusExtraLarge,
    backgroundColor: design.background,
  },
})
