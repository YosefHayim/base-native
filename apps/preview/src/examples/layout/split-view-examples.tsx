import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'

import copy from '@/copy/split-view.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { Plants } from '@/examples/layout/split-view-plants'

export function SplitViewExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.phoneNote} title={copy.phoneTitle}>
        <ExampleCase api={copy.phoneApi} name={copy.phoneName} span="full">
          <View style={[styles.window, styles.phone]}>
            <Plants />
          </View>
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.emptyNote} title={copy.emptyTitle}>
        <ExampleCase api={copy.emptyApi} name={copy.emptyName} span="full">
          <View style={styles.window}>
            <Plants />
          </View>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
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
