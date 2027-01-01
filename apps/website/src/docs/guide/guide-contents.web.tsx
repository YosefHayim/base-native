import { Link, usePathname } from 'expo-router'
import { StyleSheet, Text } from 'react-native'
import { design } from 'touchmade/design'
import { docsColors } from '@/docs/theme/docs-colors'
import { WindowBox } from '@/docs/window/window-box'
import type { WindowLook } from '@/docs/window/window-look'
import en from '../../en.json'
import { useCurrentSection } from '../component-page/section-bar.web'
import type { GuideContentsProps } from './guide-contents'

export const GUIDE_CONTENTS_ID = 'guide-contents'

const narrowestWindowWithContents = 1280

// What the guide is about, beside the text. The guide rules make it stay in
// place while the text moves.
export function GuideContents({ sections }: GuideContentsProps) {
  const pathname = usePathname()
  const { currentId, goTo } = useCurrentSection(sections)

  return (
    <WindowBox
      accessibilityLabel={en.onThisPage}
      id={GUIDE_CONTENTS_ID}
      role="navigation"
      style={styles.contents}
      windowLooks={contentsLooks}
    >
      <Text style={styles.title}>{en.onThisPage}</Text>
      {sections.map(function showLink({ id, title }) {
        const isCurrent = id == currentId

        return (
          <Link
            key={id}
            href={`${pathname}#${id}`}
            style={[styles.link, isCurrent && styles.currentLink]}
            onPress={function openSection(event) {
              event.preventDefault()
              goTo(id)
            }}
            {...(isCurrent && { 'aria-current': 'true' })}
          >
            {title}
          </Link>
        )
      })}
    </WindowBox>
  )
}

const styles = StyleSheet.create({
  contents: {
    width: 208,
    flexShrink: 0,
    alignSelf: 'flex-start',
  },
  title: {
    marginBottom: 8,
    paddingStart: 16,
    color: design.foreground,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 20,
  },
  link: {
    paddingStart: 14,
    paddingVertical: 6,
    borderStartWidth: 2,
    borderStartColor: docsColors.hairline,
    color: design.mutedForeground,
    fontSize: 13.5,
    lineHeight: 20,
  },
  currentLink: {
    borderStartColor: docsColors.accent,
    color: design.foreground,
  },
})

const contentsLooks: WindowLook[] = [
  { below: narrowestWindowWithContents, look: { display: 'none' } },
]
