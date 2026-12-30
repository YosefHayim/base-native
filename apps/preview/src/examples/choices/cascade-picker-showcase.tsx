import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { CascadePicker } from 'touchmade/cascade-picker'
import { design } from 'touchmade/design'

import copy from '@/copy/cascade-picker.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

export function CascadePickerShowcase() {
  const [areaPath, setAreaPath] = useState<string[]>([])

  const district = copy.places.find(function isDistrict(place) {
    return place.id == areaPath[0]
  })
  const city = district?.children.find(function isCity(place) {
    return place.id == areaPath[1]
  })
  const area = city?.children.find(function isArea(place) {
    return place.id == areaPath[2]
  })

  let summary = copy.shopWaiting

  if (area != null) {
    summary = `${copy.shopReady} ${area.label}: ${area.description}`
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <ShowcaseTitle>{copy.shopTitle}</ShowcaseTitle>
        <Text style={styles.line}>{copy.shopLine}</Text>
      </View>

      <CascadePicker
        label={copy.label}
        onValueChange={setAreaPath}
        options={copy.places}
        placeholder={copy.placeholder}
        search
        words={{ search: copy.searchLabel }}
        value={areaPath}
      />

      <Text role="status" style={styles.line}>
        {summary}
      </Text>
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  heading: { gap: 4 },
  line: { color: design.mutedForeground, fontSize: 13 },
})
