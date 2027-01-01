import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'
import { Stepper } from 'touchmade/stepper'
import { Switch } from 'touchmade/switch'

import copy from '@/copy/why.json'
import { writeDesignAddress } from '@/design-editor/address'
import { createDesignFromSettings } from '@/design-editor/settings'
import { Segments } from '@/docs/component-page/segments'
import { GuideScene } from '@/docs/guide/guide-scene'
import { clayLook, readyLooks } from '@/docs/header-menu/design-panel'
import { docsColors } from '@/docs/theme/docs-colors'
import { usePageTheme } from '@/docs/theme/use-page-theme'

const words = copy.looks

// One card of real controls. The reader dresses it in four designs.
export function DressedBooking() {
  const pageTheme = usePageTheme()
  const [chosenLook, setChosenLook] = useState(clayLook)
  const [guests, setGuests] = useState(2)
  const [isReminderOn, setIsReminderOn] = useState(true)

  function handleChoose(color: string) {
    const nextLook = readyLooks.find(function hasColor(readyLook) {
      return readyLook.color == color
    })

    if (nextLook != null) {
      setChosenLook(nextLook)
    }
  }

  return (
    <GuideScene
      caption={words.caption}
      href={{
        pathname: '/design',
        params: writeDesignAddress(chosenLook.settings),
      }}
      id="why-looks"
    >
      <DesignProvider
        colorMode={pageTheme}
        design={createDesignFromSettings(chosenLook.settings)}
      >
        <View style={styles.card}>
          <View>
            <Text style={styles.title}>{words.dinner}</Text>
            <Text style={styles.line}>{words.place}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>{words.guests}</Text>
            <Stepper
              entrance="none"
              max={8}
              min={1}
              value={guests}
              onValueChange={setGuests}
            />
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>{words.remind}</Text>
            <Switch
              checked={isReminderOn}
              entrance="none"
              label={words.remind}
              onCheckedChange={setIsReminderOn}
            />
          </View>
          <Button entrance="none" label={words.book} />
        </View>
      </DesignProvider>

      <View>
        <Segments
          chosen={chosenLook.color}
          hasLabels={true}
          isRadioGroup={true}
          label={words.pick}
          segments={readyLooks.map(function createSegment({ color, settings }) {
            const dotColor = settings.brand ?? design.foreground

            return {
              name: color,
              label: color,
              sign: (
                <View style={[styles.dot, { backgroundColor: dotColor }]} />
              ),
            }
          })}
          onChoose={handleChoose}
        />
      </View>
    </GuideScene>
  )
}

const styles = StyleSheet.create({
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  card: {
    width: '100%',
    maxWidth: 340,
    gap: 22,
    padding: 24,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: design.background,
    boxShadow: docsColors.sheetShadow,
  },
  title: {
    color: design.foreground,
    fontSize: 19,
    fontWeight: '600',
    letterSpacing: -0.4,
    lineHeight: 26,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 21,
  },
  row: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    color: design.foreground,
    fontSize: 15,
    lineHeight: 22,
  },
})
