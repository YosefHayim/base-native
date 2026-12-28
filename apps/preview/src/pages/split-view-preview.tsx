import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'

import copy from '@/copy/split-view.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import { Plants } from '@/pages/split-view-plants'

export function SplitViewPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.phoneNote} title={copy.phoneTitle}>
        <SampleCase api={copy.phoneApi} name={copy.phoneName} span="full">
          <View style={[looks.window, looks.phone]}>
            <Plants />
          </View>
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.emptyNote} title={copy.emptyTitle}>
        <SampleCase api={copy.emptyApi} name={copy.emptyName} span="full">
          <View style={looks.window}>
            <Plants />
          </View>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  window: {
    width: '100%',
    height: 460,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: 20,
    borderCurve: 'continuous',
  },
  phone: {
    maxWidth: 360,
    alignSelf: 'center',
  },
})
