import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import {
  type AppDesign,
  createDesign,
  type Design,
  design,
} from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'
import { Switch } from 'touchmade/switch'

import copy from '@/copy/your-code.json'
import { Segments } from '@/docs/component-page/segments'
import { GuideScene } from '@/docs/guide/guide-scene'
import { GuideFile, GuideText } from '@/docs/guide/guide-text'
import { docsColors } from '@/docs/theme/docs-colors'
import { usePageTheme } from '@/docs/theme/use-page-theme'

type ChangePlace = 'place' | 'app' | 'component'

const words = copy.change

const placeSegments = [
  { name: 'place', label: words.ways.place.label },
  { name: 'app', label: words.ways.app.label },
  { name: 'component', label: words.ways.component.label },
] as const

const usualDesign = createDesign()
const greenDesign = createDesign({ brand: '#0a7a4a', corners: 'square' })

// The page can't edit a file. Only the buttons stand in this design, so they
// look exactly as after the change that the code shows.
const HIGHER_BUTTON = 56
const higherButtonDesign: AppDesign = {
  ...usualDesign,
  light: makeButtonsHigher(usualDesign.light),
  dark: makeButtonsHigher(usualDesign.dark),
}

function makeButtonsHigher(usualLook: Design): Design {
  return { ...usualLook, controlHeight: HIGHER_BUTTON }
}

function pickAppDesign(place: ChangePlace) {
  if (place == 'app') {
    return greenDesign
  }

  return usualDesign
}

function pickButtonDesign(place: ChangePlace) {
  if (place == 'component') {
    return higherButtonDesign
  }

  return pickAppDesign(place)
}

// The same three controls, changed in one of the three places.
export function ChangePlaces() {
  const pageTheme = usePageTheme()
  const [place, setPlace] = useState<ChangePlace>('place')
  const [wantsReceipt, setWantsReceipt] = useState(true)
  const way = words.ways[place]

  return (
    <View id="change-places" style={styles.places} testID="guide-choices">
      <Segments
        chosen={place}
        hasLabels={true}
        isRadioGroup={true}
        label={words.chooseLabel}
        segments={placeSegments}
        onChoose={setPlace}
      />
      <GuideText lines={[way.line]} />
      <GuideScene id="change-place">
        <DesignProvider colorMode={pageTheme} design={pickAppDesign(place)}>
          <View style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.label}>{words.remind}</Text>
              <Switch
                checked={wantsReceipt}
                entrance="none"
                label={words.remind}
                onCheckedChange={setWantsReceipt}
              />
            </View>
            <DesignProvider
              colorMode={pageTheme}
              design={pickButtonDesign(place)}
            >
              <View style={styles.buttons}>
                <Button
                  entrance="none"
                  label={words.save}
                  {...(place == 'place' && { style: styles.wide })}
                />
                <Button
                  entrance="none"
                  label={words.cancel}
                  variant="outline"
                />
              </View>
            </DesignProvider>
          </View>
        </DesignProvider>
      </GuideScene>
      <GuideFile code={way.code} name={way.file} />
    </View>
  )
}

const styles = StyleSheet.create({
  places: {
    alignItems: 'stretch',
    gap: 20,
  },
  card: {
    width: '100%',
    maxWidth: 340,
    gap: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: design.background,
    boxShadow: docsColors.sheetShadow,
  },
  row: {
    minHeight: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    color: design.foreground,
    fontSize: 15,
    lineHeight: 22,
  },
  buttons: {
    alignItems: 'flex-start',
    gap: 10,
  },
  wide: {
    alignSelf: 'stretch',
  },
})
