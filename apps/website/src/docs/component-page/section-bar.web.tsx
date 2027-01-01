import { Link, usePathname } from 'expo-router'
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  type LayoutChangeEvent,
  type LayoutRectangle,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { design } from 'touchmade/design'
import { drawInsideRing } from 'touchmade/parts/inside-ring'
import { docsColors } from '@/docs/theme/docs-colors'
import { isForThePage } from '@/docs/window/page-keys'
import { WindowBox } from '@/docs/window/window-box'
import type { WindowLook } from '@/docs/window/window-look'
import {
  narrowestWindowWithRow,
  pageSide,
  pageSideLooks,
  pageStart,
} from '@/docs/window/window-widths'
import en from '@/en.json'
import type { PageSection, SectionBarProps } from './section-bar'
import { glideToSection, SCROLLER_ID } from './section-glide'
import { useWasBuiltAhead } from './stage/use-was-built-ahead'

const LINKS_ID = 'section-links'

// The sections of this page. The line under them glides to where the reader is.
export function SectionBar({ title, sections, children }: SectionBarProps) {
  const { currentId, goTo } = useCurrentSection(sections)
  const [places, setPlaces] = useState<ReadonlyMap<string, LayoutRectangle>>(
    new Map(),
  )

  const currentPlace = places.get(currentId)
  const isBelowStage = currentId != sections[0]?.id

  useEffect(
    function showCurrentLink() {
      // On a phone the bar is wider than the screen. React Native Web puts its
      // own scrollTo on this element, so the browser's one is called scroll.
      if (currentPlace != null) {
        document
          .getElementById(LINKS_ID)
          ?.scroll({ left: currentPlace.x - 60, behavior: 'smooth' })
      }
    },
    [currentPlace],
  )

  function rememberPlace(sectionId: string, place: LayoutRectangle) {
    setPlaces(function keepOthers(knownPlaces) {
      return new Map(knownPlaces).set(sectionId, place)
    })
  }

  return (
    <WindowBox
      accessibilityLabel={en.onThisPage}
      id="section-bar"
      role="navigation"
      style={styles.bar}
      windowLooks={pageSideLooks}
    >
      <WindowBox
        aria-hidden
        id="section-title"
        style={[styles.titlePlace, isBelowStage && styles.shownTitlePlace]}
        windowLooks={titleLooks}
      >
        <Text numberOfLines={1} style={styles.title}>
          {title}
        </Text>
      </WindowBox>

      <ScrollView
        contentContainerStyle={styles.links}
        horizontal
        id={LINKS_ID}
        showsHorizontalScrollIndicator={false}
        style={styles.linksPlace}
      >
        {currentPlace != null && (
          <View
            id="section-marker"
            style={[
              styles.marker,
              {
                width: currentPlace.width,
                transform: [{ translateX: currentPlace.x }],
              },
            ]}
          />
        )}
        {sections.map(function showLink(section, position) {
          return (
            <SectionLink
              key={section.id}
              isCurrent={section.id == currentId}
              keyName={String(position + 1)}
              section={section}
              onOpen={goTo}
              onPlace={rememberPlace}
            />
          )
        })}
      </ScrollView>

      {children}
    </WindowBox>
  )
}

interface SectionLinkProps {
  section: PageSection
  // The key on the keyboard that leads there.
  keyName: string
  isCurrent: boolean
  onOpen: (sectionId: string) => void
  onPlace: (sectionId: string, place: LayoutRectangle) => void
}

function SectionLink({
  section,
  keyName,
  isCurrent,
  onOpen,
  onPlace,
}: SectionLinkProps) {
  const pathname = usePathname()

  return (
    <View
      style={styles.link}
      onLayout={function readPlace(layoutEvent: LayoutChangeEvent) {
        onPlace(section.id, layoutEvent.nativeEvent.layout)
      }}
    >
      <Link
        aria-current={isCurrent ? 'true' : undefined}
        aria-keyshortcuts={keyName}
        href={`${pathname}#${section.id}`}
        style={[styles.label, isCurrent && styles.currentLabel]}
        onPress={function openSection(event) {
          event.preventDefault()
          onOpen(section.id)
        }}
      >
        {section.title}
      </Link>
    </View>
  )
}

export function useCurrentSection(sections: readonly PageSection[]) {
  const wasBuiltAhead = useWasBuiltAhead()
  const [currentId, setCurrentId] = useState(sections[0]?.id ?? '')
  // While the page glides, the marker is already on its way to the same place.
  const isGliding = useRef(false)

  const goTo = useCallback(function goTo(sectionId: string) {
    isGliding.current = true
    setCurrentId(sectionId)

    const pageAddress = window.location.pathname + window.location.search

    window.history.replaceState(
      window.history.state,
      '',
      `${pageAddress}#${sectionId}`,
    )

    glideToSection(sectionId, function arrive() {
      isGliding.current = false
    })
  }, [])

  useEffect(
    function followReader() {
      const scroller = document.getElementById(SCROLLER_ID)

      if (scroller == null) {
        return
      }

      function readCurrentSection() {
        if (isGliding.current == false) {
          setCurrentId(findCurrentSection(sections))
        }
      }

      scroller.addEventListener('scroll', readCurrentSection, { passive: true })

      return function stopFollowing() {
        scroller.removeEventListener('scroll', readCurrentSection)
      }
    },
    [sections],
  )

  // A built page follows its link by itself, long before the bar is awake. Later
  // it would pull back somebody who has scrolled on.
  useEffect(
    function openLinkedSection() {
      const linkedId = window.location.hash.slice(1)

      if (linkedId != '' && wasBuiltAhead == false) {
        document.getElementById(linkedId)?.scrollIntoView()
      }
    },
    [wasBuiltAhead],
  )

  useEffect(
    function openWithNumberKeys() {
      function handleKey(event: KeyboardEvent) {
        const section = sections[Number(event.key) - 1]

        if (section != null && isForThePage(event)) {
          goTo(section.id)
        }
      }

      document.addEventListener('keydown', handleKey)

      return function stopListening() {
        document.removeEventListener('keydown', handleKey)
      }
    },
    [goTo, sections],
  )

  return { currentId, goTo }
}

function findCurrentSection(sections: readonly PageSection[]) {
  const lineOnScreen = window.innerHeight * 0.35
  let currentId = sections[0]?.id ?? ''

  for (const section of sections) {
    const top = document.getElementById(section.id)?.getBoundingClientRect().top

    if (top != null && top < lineOnScreen) {
      currentId = section.id
    }
  }

  return currentId
}

export const sectionBarHeight = 52

const styles = StyleSheet.create({
  bar: {
    height: sectionBarHeight,
    flexDirection: 'row',
    alignItems: 'center',
    paddingStart: pageStart,
    paddingEnd: pageSide,
    borderBottomWidth: 1,
    borderBottomColor: docsColors.hairline,
  },
  titlePlace: {
    maxWidth: 0,
    flexShrink: 0,
    overflow: 'hidden',
    opacity: 0,
  },
  shownTitlePlace: {
    maxWidth: 200,
    marginEnd: 24,
    opacity: 1,
  },
  title: {
    color: design.foreground,
    fontSize: 14,
    fontWeight: '600',
  },
  linksPlace: {
    flexGrow: 1,
    flexShrink: 1,
    height: sectionBarHeight,
  },
  links: {
    height: sectionBarHeight - 1,
    alignItems: 'stretch',
    gap: 26,
    paddingEnd: 14,
  },
  link: {
    justifyContent: 'center',
  },
  label: {
    position: 'relative',
    paddingVertical: 14,
    color: design.mutedForeground,
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 22,
    ...drawInsideRing(8, 2),
  },
  currentLabel: {
    color: design.foreground,
  },
  marker: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    height: 2,
    borderRadius: 2,
    backgroundColor: design.foreground,
  },
})

const titleLooks: WindowLook[] = [
  { below: narrowestWindowWithRow, look: { display: 'none' } },
]
