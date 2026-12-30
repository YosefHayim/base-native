import { usePathname } from 'expo-router'
import type { ReactNode } from 'react'
import { Platform, StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'

import { pickComponentNeighbors } from '@/docs/catalogue/component-neighbors'
import { CopyPage } from '@/docs/component-page/page-actions'
import { NeighborLink } from '@/docs/component-page/page-end'
import type { PageSection } from '@/docs/component-page/section-bar'
import { guideSteps } from '@/docs/shell/docs-groups'
import { PageTitle } from '@/docs/shell/page-title'
import { docsColors } from '@/docs/theme/docs-colors'
import { WindowBox, WindowText } from '@/docs/window/window-box'
import type { WindowLook } from '@/docs/window/window-look'
import { narrowestWindowWithRow } from '@/docs/window/window-widths'
import en from '@/en.json'
import { GuideContents } from './guide-contents'

interface GuidePageProps {
  title: string
  // Stands in the tab and in search results.
  searchTitle: string
  lead: string
  // Their ids are those of the sections in the text.
  sections: readonly PageSection[]
  children: ReactNode
}

export function GuidePage({
  title,
  searchTitle,
  lead,
  sections,
  children,
}: GuidePageProps) {
  return (
    <View style={styles.page} testID="guide">
      <PageTitle title={searchTitle} />

      <View style={styles.column}>
        <View style={styles.heading}>
          <WindowText
            aria-level={1}
            id="guide-title"
            role="heading"
            style={styles.title}
            windowLooks={titleLooks}
          >
            {title}
          </WindowText>
          <WindowText
            id="guide-lead"
            style={styles.lead}
            windowLooks={leadLooks}
          >
            {lead}
          </WindowText>
          <GuideActions />
        </View>

        <WindowBox
          id="guide-sections"
          style={styles.sections}
          windowLooks={sectionsLooks}
        >
          {children}
        </WindowBox>
        <GuideSteps />
      </View>

      <GuideContents sections={sections} />
    </View>
  )
}

// Most people don't read a guide to the end. They hand it to an AI assistant.
// The app on a phone has no such text.
function GuideActions() {
  const pathname = usePathname()

  if (Platform.OS != 'web') {
    return null
  }

  return (
    <View style={styles.actions}>
      <CopyPage menuAlign="start" path={pathname} question={en.guideQuestion} />
    </View>
  )
}

// The guides are read one after the other.
function GuideSteps() {
  const pathname = usePathname()
  const { previous, next } = pickComponentNeighbors(guideSteps, pathname)

  return (
    <View style={styles.steps} testID="guide-steps">
      <View style={styles.side}>
        {previous != null && (
          <NeighborLink direction="previous" neighbor={previous} />
        )}
      </View>
      <View style={[styles.side, styles.nextSide]}>
        {next != null && <NeighborLink direction="next" neighbor={next} />}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  page: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'flex-start',
    gap: 80,
  },
  column: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    minWidth: 0,
    maxWidth: 700,
  },
  heading: {
    gap: 18,
    paddingTop: 12,
  },
  title: {
    color: design.foreground,
    fontSize: 48,
    fontWeight: '600',
    letterSpacing: -1.6,
    lineHeight: 54,
  },
  lead: {
    color: design.mutedForeground,
    fontSize: 20,
    letterSpacing: -0.2,
    lineHeight: 32,
  },
  actions: {
    flexDirection: 'row',
    paddingTop: 6,
  },
  sections: {
    gap: 76,
    paddingTop: 64,
  },
  steps: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 80,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: docsColors.hairline,
  },
  side: {
    flex: 1,
    minWidth: 0,
    alignItems: 'flex-start',
  },
  nextSide: {
    alignItems: 'flex-end',
  },
})

const titleLooks: WindowLook[] = [
  {
    below: narrowestWindowWithRow,
    look: { fontSize: 36, lineHeight: 42, letterSpacing: -1 },
  },
]

const leadLooks: WindowLook[] = [
  {
    below: narrowestWindowWithRow,
    look: { fontSize: 18, lineHeight: 29 },
  },
]

const sectionsLooks: WindowLook[] = [
  { below: narrowestWindowWithRow, look: { gap: 60, paddingTop: 48 } },
]
