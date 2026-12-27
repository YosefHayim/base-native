import { design } from 'base-native/design'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/home.json'
import { ActionLink } from '@/docs/action-link'
import { writeWithComponentCount } from '@/docs/catalogue'
import { docsColors } from '@/docs/docs-colors'
import { topBarHeight } from '@/docs/docs-top-bar'
import { WindowBox, WindowText } from '@/docs/window-box'
import type { WindowLook } from '@/docs/window-look'

import { CopyCommand } from './copy-command'
import { PlatformMarks } from './platform-marks'
import { mediumWindow, narrowWindow } from './window-widths'

export function Opening() {
  return (
    <WindowBox
      id="front-opening"
      style={looks.opening}
      windowLooks={openingLooks}
    >
      <WindowText
        aria-level={1}
        id="front-headline"
        role="heading"
        style={looks.headline}
        windowLooks={headlineLooks}
      >
        <Text>{`${copy.headline}\n`}</Text>
        <Text style={looks.headlineEnd}>{copy.headlineEnd}</Text>
      </WindowText>

      <Text id="front-introduction" style={looks.introduction}>
        {writeWithComponentCount(copy.introduction)}
      </Text>

      <View style={looks.actions}>
        <ActionLink href="/components" label={copy.browse} size="lg" />
        <CopyCommand command={copy.installCommand} />
      </View>

      <PlatformMarks />
    </WindowBox>
  )
}

const looks = StyleSheet.create({
  opening: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: topBarHeight + 72,
    paddingBottom: 56,
  },
  headline: {
    color: design.foreground,
    fontSize: 68,
    fontWeight: '600',
    letterSpacing: -3,
    lineHeight: 71,
    textAlign: 'center',
  },
  headlineEnd: {
    color: docsColors.faint,
  },
  introduction: {
    maxWidth: 560,
    marginTop: 24,
    color: design.mutedForeground,
    fontSize: 18,
    letterSpacing: -0.18,
    lineHeight: 28,
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    marginTop: 32,
  },
})

const openingLooks: WindowLook[] = [
  {
    below: narrowWindow,
    look: {
      paddingInline: 20,
      paddingTop: topBarHeight + 48,
      paddingBottom: 40,
    },
  },
]

const headlineLooks: WindowLook[] = [
  { below: 1350, look: { fontSize: 60, lineHeight: 62, letterSpacing: -2.7 } },
  {
    below: mediumWindow,
    look: { fontSize: 51, lineHeight: 53, letterSpacing: -2.3 },
  },
  { below: 900, look: { fontSize: 42, lineHeight: 44, letterSpacing: -1.9 } },
  {
    below: narrowWindow,
    look: { fontSize: 34, lineHeight: 36, letterSpacing: -1.5 },
  },
]
