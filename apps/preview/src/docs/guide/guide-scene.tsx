import type { Href } from 'expo-router'
import type { ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'
import { HoverLink } from '@/docs/shell/hover-link'
import { docsColors } from '@/docs/theme/docs-colors'
import { WindowBox } from '@/docs/window/window-box'
import type { WindowLook } from '@/docs/window/window-look'
import { narrowestWindowWithRow } from '@/docs/window/window-widths'

interface GuideSceneProps {
  id: string
  caption?: string
  // The page of what is shown.
  href?: Href
  children: ReactNode
}

// A place inside the text for something that really works.
export function GuideScene({ id, caption, href, children }: GuideSceneProps) {
  return (
    <View style={styles.scene} testID="guide-scene">
      <WindowBox id={id} style={styles.stage} windowLooks={stageLooks}>
        {children}
      </WindowBox>

      {caption != null && href == null && (
        <View style={styles.foot}>
          <Text style={styles.caption}>{caption}</Text>
        </View>
      )}

      {caption != null && href != null && (
        <HoverLink
          href={href}
          hoveredStyle={styles.hoveredFoot}
          style={styles.foot}
        >
          <Text style={styles.caption}>{caption}</Text>
          <Icon
            color="mutedForeground"
            height={16}
            name="arrow-right"
            width={16}
          />
        </HoverLink>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  scene: {
    width: '100%',
    overflow: 'hidden',
    marginVertical: 12,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 22,
    borderCurve: 'continuous',
    backgroundColor: docsColors.stage,
  },
  stage: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 32,
    paddingHorizontal: 40,
    paddingVertical: 52,
  },
  foot: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: docsColors.hairline,
    backgroundColor: docsColors.surface,
  },
  hoveredFoot: {
    backgroundColor: docsColors.fill,
  },
  caption: {
    flexShrink: 1,
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 21,
  },
})

const stageLooks: WindowLook[] = [
  {
    below: narrowestWindowWithRow,
    look: { paddingInline: 16, paddingTop: 32, paddingBottom: 32 },
  },
]
