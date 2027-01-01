import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'
import { Slider } from 'touchmade/slider'
import { Switch } from 'touchmade/switch'

import copy from '@/copy/site-header.json'
import { writeDesignAddress } from '@/design-editor/address'
import {
  createDesignFromSettings,
  type DesignSettings,
  defaultSettings,
} from '@/design-editor/settings'

import { usePageTheme } from '@/docs/theme/use-page-theme'
import { MenuBoard, MenuEndLink, MenuLink, MenuLive } from './menu-parts'

const words = copy.design

interface ReadyLook {
  color: string
  title: string
  line: string
  settings: DesignSettings
}

export const clayLook: ReadyLook = {
  ...words.looks.clay,
  settings: { ...defaultSettings, brand: '#b4532a', corners: 'round' },
}

export const readyLooks: readonly ReadyLook[] = [
  clayLook,
  {
    ...words.looks.green,
    settings: { ...defaultSettings, brand: '#0a7a4a', corners: 'square' },
  },
  {
    ...words.looks.violet,
    settings: { ...defaultSettings, brand: '#6d4aff', density: 'roomy' },
  },
  {
    ...words.looks.ink,
    settings: { ...defaultSettings, density: 'compact', shadows: 'none' },
  },
]

// Ready looks. The one under the mouse dresses the controls beside it, and a
// press opens the design page with exactly these settings.
export function DesignPanel() {
  const [markedLook, setMarkedLook] = useState(clayLook)

  return (
    <MenuBoard live={<DressedControls settings={markedLook.settings} />}>
      {readyLooks.map(function showLook(readyLook) {
        const { title, line, settings } = readyLook

        return (
          <MenuLink
            key={title}
            href={{ pathname: '/design', params: writeDesignAddress(settings) }}
            isMarked={title == markedLook.title}
            isWide={true}
            line={line}
            sign={<LookSign settings={settings} />}
            title={title}
            onMark={function markLook() {
              setMarkedLook(readyLook)
            }}
          />
        )
      })}
      <MenuEndLink href="/design" label={words.everySetting} />
    </MenuBoard>
  )
}

interface LookProps {
  settings: DesignSettings
}

// A button as small as a sign, in the color and the corners of the look.
function LookSign({ settings }: LookProps) {
  const pageTheme = usePageTheme()
  const { primary, radiusMedium } =
    createDesignFromSettings(settings)[pageTheme]

  const swatch = {
    borderRadius: Math.min(radiusMedium, 11),
    backgroundColor: primary,
  }

  return <View style={[styles.swatch, swatch]} />
}

function DressedControls({ settings }: LookProps) {
  const pageTheme = usePageTheme()
  const [isReminderOn, setIsReminderOn] = useState(true)

  return (
    <MenuLive title={words.tryTitle}>
      <DesignProvider
        colorMode={pageTheme}
        design={createDesignFromSettings(settings)}
      >
        <View style={styles.controls}>
          <View style={styles.reminder}>
            <Text style={styles.reminderLabel}>{words.reminder}</Text>
            <Switch
              checked={isReminderOn}
              entrance="none"
              label={words.reminder}
              onCheckedChange={setIsReminderOn}
            />
          </View>
          <Slider defaultValue={[60]} entrance="none" label={words.guests} />
          <Button entrance="none" label={words.book} />
        </View>
      </DesignProvider>
    </MenuLive>
  )
}

const styles = StyleSheet.create({
  swatch: {
    width: 22,
    height: 22,
  },
  controls: {
    width: 208,
    gap: 22,
  },
  reminder: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  reminderLabel: {
    color: design.foreground,
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 20,
  },
})
