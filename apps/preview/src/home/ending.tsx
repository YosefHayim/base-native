import { design } from 'base-native/design'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/home.json'
import { ActionLink } from '@/docs/action-link'
import { WindowBox, WindowText } from '@/docs/window-box'
import type { WindowLook } from '@/docs/window-look'

import { CopyCommand } from './copy-command'
import { titleLooks } from './front-section'
import { narrowWindow } from './window-widths'

export function Ending() {
  return (
    <WindowBox id="front-ending" style={looks.ending} windowLooks={endingLooks}>
      <WindowText
        aria-level={2}
        id="front-ending-title"
        role="heading"
        style={looks.title}
        windowLooks={titleLooks}
      >
        {copy.endingTitle}
      </WindowText>

      <View style={looks.actions}>
        <ActionLink href="/getting-started" label={copy.start} size="lg" />
        <CopyCommand command={copy.installCommand} />
      </View>
    </WindowBox>
  )
}

const looks = StyleSheet.create({
  ending: {
    alignItems: 'center',
    gap: 32,
    paddingHorizontal: 20,
    paddingTop: 160,
    paddingBottom: 150,
  },
  title: {
    color: design.foreground,
    fontSize: 46,
    fontWeight: '600',
    letterSpacing: -1.6,
    lineHeight: 50,
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
  },
})

const endingLooks: WindowLook[] = [
  { below: narrowWindow, look: { paddingBlock: 110 } },
]
