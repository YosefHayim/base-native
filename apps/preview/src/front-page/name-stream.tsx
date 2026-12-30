import { type Href, useRouter } from 'expo-router'
import { type MouseEvent, memo } from 'react'
import { StyleSheet, Text } from 'react-native'
import { design } from 'touchmade/design'

import { catalogueEntries } from '@/docs/catalogue/catalogue'
import type { CatalogueEntry } from '@/docs/catalogue/component-groups'
import { writeWithKitCounts } from '@/docs/catalogue/kit-counts'
import { HoverLink } from '@/docs/shell/hover-link'
import { docsColors } from '@/docs/theme/docs-colors'

import words from './words.json'

const half = Math.ceil(catalogueEntries.length / 2)
const lines = [catalogueEntries.slice(0, half), catalogueEntries.slice(half)]

// Every component of the kit by its name, in two lines that never end.
export const NameStream = memo(function NameStream() {
  return (
    <div id="rows-names">
      <div id="rows-names-words">
        <Text aria-level={2} role="heading" style={styles.title}>
          {writeWithKitCounts(words.names.title)}
        </Text>
        <HoverLink
          href="/components"
          hoveredStyle={styles.hovered}
          style={styles.browse}
        >
          <Text style={styles.browseWords}>{words.names.browse}</Text>
        </HoverLink>
      </div>

      {lines.map(function showLine(line, position) {
        return (
          <div key={line[0]?.name} className="rows-line" data-line={position}>
            <NameLine line={line} />
            {/* The same names again, so the end of the line is never seen. */}
            <NameLine line={line} />
          </div>
        )
      })}
    </div>
  )
})

// The link above leads a keyboard and a screen reader to the same names.
function NameLine({ line }: { line: readonly CatalogueEntry[] }) {
  const router = useRouter()

  function goToPage(event: MouseEvent<HTMLElement>, href: Href) {
    const opensNewTab = event.metaKey || event.ctrlKey || event.shiftKey

    if (opensNewTab) {
      return
    }

    event.preventDefault()
    router.push(href)
  }

  return (
    <div aria-hidden className="rows-names">
      {line.map(function showName({ name, href }) {
        return (
          <a
            key={href}
            href={href}
            tabIndex={-1}
            onClick={function openPage(event) {
              goToPage(event, href)
            }}
          >
            {name}
          </a>
        )
      })}
    </div>
  )
}

const styles = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
    lineHeight: 28,
  },
  browse: {
    minHeight: 44,
    justifyContent: 'center',
  },
  hovered: {
    opacity: 0.7,
  },
  browseWords: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
    textDecorationLine: 'underline',
    textDecorationColor: docsColors.faint,
  },
})
