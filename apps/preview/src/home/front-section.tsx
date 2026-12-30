import type { ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'

import { docsColors } from '@/docs/theme/docs-colors'
import { WindowBox, WindowText } from '@/docs/window/window-box'
import type { WindowLook } from '@/docs/window/window-look'

import { mediumWindow, narrowWindow } from './window-widths'

interface FrontSectionProps {
  name: string
  title: string
  titleEnd: string
  children: ReactNode
  // A sentence under the title.
  line?: string
  lineLooks?: readonly WindowLook[]
}

export function FrontSection({
  name,
  title,
  titleEnd,
  children,
  line,
  lineLooks = [],
}: FrontSectionProps) {
  return (
    <WindowBox
      id={`front-${name}`}
      style={styles.section}
      windowLooks={sectionLooks}
    >
      <View style={styles.words}>
        <WindowText
          aria-level={2}
          id={`front-${name}-title`}
          role="heading"
          style={styles.title}
          windowLooks={titleLooks}
        >
          <Text>{`${title}\n`}</Text>
          <Text style={styles.titleEnd}>{titleEnd}</Text>
        </WindowText>

        {line != null && (
          <WindowText
            id={`front-${name}-line`}
            style={styles.line}
            windowLooks={lineLooks}
          >
            {line}
          </WindowText>
        )}
      </View>

      {children}
    </WindowBox>
  )
}

const styles = StyleSheet.create({
  section: {
    width: '100%',
    maxWidth: 1240,
    alignSelf: 'center',
    paddingHorizontal: 28,
    paddingTop: 120,
  },
  words: {
    gap: 18,
    marginBottom: 48,
  },
  title: {
    color: design.foreground,
    fontSize: 46,
    fontWeight: '600',
    letterSpacing: -1.6,
    lineHeight: 50,
  },
  titleEnd: {
    color: docsColors.faint,
  },
  line: {
    maxWidth: 480,
    color: design.mutedForeground,
    fontSize: 17,
    lineHeight: 26,
  },
})

export const titleLooks: WindowLook[] = [
  { below: 1350, look: { fontSize: 40, lineHeight: 44, letterSpacing: -1.4 } },
  {
    below: mediumWindow,
    look: { fontSize: 35, lineHeight: 38, letterSpacing: -1.2 },
  },
  {
    below: narrowWindow,
    look: { fontSize: 30, lineHeight: 33, letterSpacing: -1 },
  },
]

const sectionLooks: WindowLook[] = [
  { below: narrowWindow, look: { paddingInline: 20, paddingTop: 88 } },
]
