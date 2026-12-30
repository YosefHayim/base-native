import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { SizeGuide } from 'touchmade/size-guide'

import copy from '@/copy/size-guide.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

import { shirtMeasures, shirtSizes } from './size-guide-example'

export function SizeGuideShowcase() {
  return (
    <ShowcaseSheet>
      <View>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.line}>{copy.showcaseLine}</Text>
      </View>

      <SizeGuide
        defaultMeasurements={{ chest: 100 }}
        entrance="none"
        label={copy.tableLabel}
        measures={shirtMeasures}
        sizes={shirtSizes}
      />
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  line: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
})
