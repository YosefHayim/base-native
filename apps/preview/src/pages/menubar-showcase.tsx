import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarTrigger,
} from 'base-native/menubar'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/menubar.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function MenubarShowcase() {
  const [isFinal, setIsFinal] = useState(false)
  const [showsAttendance, setShowsAttendance] = useState(true)
  const [textSize, setTextSize] = useState('small')

  function toggleFinal() {
    setIsFinal(isFinal == false)
  }

  function readSignLabel() {
    if (isFinal) {
      return copy.showcaseReopen
    }

    return copy.showcaseSignOff
  }

  function readStatus() {
    if (isFinal) {
      return copy.showcaseFinal
    }

    return copy.showcaseDraft
  }

  function pickBodyLook() {
    if (textSize == 'large') {
      return [looks.body, looks.bodyLarge]
    }

    return looks.body
  }

  function showAttendance() {
    if (showsAttendance == false) {
      return null
    }

    return <Text style={looks.note}>{copy.showcasePresent}</Text>
  }

  return (
    <View style={looks.above}>
      <ShowcaseSheet>
        <Menubar entrance="none" style={looks.bar}>
          <MenubarMenu>
            <MenubarTrigger>{copy.showcaseFile}</MenubarTrigger>
            <MenubarContent>
              <MenubarItem onSelect={toggleFinal}>
                {readSignLabel()}
              </MenubarItem>
            </MenubarContent>
          </MenubarMenu>

          <MenubarMenu>
            <MenubarTrigger>{copy.showcaseView}</MenubarTrigger>
            <MenubarContent>
              <MenubarCheckboxItem
                checked={showsAttendance}
                onCheckedChange={setShowsAttendance}
              >
                {copy.showcaseAttendance}
              </MenubarCheckboxItem>

              <MenubarRadioGroup value={textSize} onValueChange={setTextSize}>
                <MenubarRadioItem value="small">
                  {copy.showcaseSmall}
                </MenubarRadioItem>
                <MenubarRadioItem value="large">
                  {copy.showcaseLarge}
                </MenubarRadioItem>
              </MenubarRadioGroup>
            </MenubarContent>
          </MenubarMenu>
        </Menubar>

        <View style={looks.page}>
          <Text style={looks.note}>{readStatus()}</Text>
          <Text style={looks.heading}>{copy.showcaseHeading}</Text>
          <Text style={pickBodyLook()}>{copy.showcaseBody}</Text>
          {showAttendance()}
        </View>
      </ShowcaseSheet>
    </View>
  )
}

const looks = StyleSheet.create({
  // The open panel may pass the sheet's edge, so nothing after it covers it.
  above: {
    width: '100%',
    alignItems: 'center',
    zIndex: 1,
  },
  bar: {
    zIndex: 1,
  },
  page: {
    gap: 10,
  },
  heading: {
    color: theme.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  body: {
    color: theme.foreground,
    fontSize: 15,
    lineHeight: 22,
  },
  bodyLarge: {
    fontSize: 18,
    lineHeight: 27,
  },
  note: {
    color: theme.mutedForeground,
    fontSize: 14,
  },
})
