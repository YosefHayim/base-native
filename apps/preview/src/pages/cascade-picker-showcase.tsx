import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { CascadePicker } from 'touchmade/cascade-picker'
import { design } from 'touchmade/design'

import copy from '@/copy/cascade-picker.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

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
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.shopTitle}</Text>
        <Text style={looks.line}>{copy.shopLine}</Text>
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

      <Text role="status" style={looks.line}>
        {summary}
      </Text>
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  heading: { gap: 4 },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: { color: design.mutedForeground, fontSize: 13 },
})
