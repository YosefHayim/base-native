import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { SharePanel } from 'touchmade/share-sheet'

import copy from '@/copy/share-sheet.json'

export function ShareSheetSample() {
  return (
    <View aria-hidden={true} inert={true} style={looks.sample}>
      <SharePanel
        people={[
          { id: 'noa', name: copy.noa },
          { id: 'omar', name: copy.omar },
          { id: 'maya', name: copy.maya },
        ]}
        title={copy.recipe}
      />
    </View>
  )
}

const looks = StyleSheet.create({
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
