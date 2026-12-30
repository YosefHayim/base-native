import { type Href, usePathname } from 'expo-router'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Icon, type IconName } from 'touchmade/icon'
import { pickComponentNeighbors } from '@/docs/catalogue/component-neighbors'
import { GalleryCardPicture } from '@/docs/catalogue/gallery-card-picture'
import { pickSimilarComponents } from '@/docs/catalogue/similar-components'
import { componentLinks, type DocsLink } from '@/docs/shell/docs-groups'
import { githubUrl } from '@/docs/shell/docs-urls'
import { HoverLink } from '@/docs/shell/hover-link'
import { docsColors } from '@/docs/theme/docs-colors'
import { WindowBox } from '@/docs/window/window-box'
import type { WindowLook } from '@/docs/window/window-look'
import { narrowestWindowWithRow } from '@/docs/window/window-widths'
import en from '@/en.json'

export function SimilarComponents() {
  const pathname = usePathname()
  const similarComponents = pickSimilarComponents(pathname)

  return (
    <View id="similar-components">
      {similarComponents.map(function showComponent({ name, href }) {
        return (
          <HoverLink
            key={href}
            accessibilityLabel={name}
            href={href}
            hoveredStyle={null}
            style={styles.card}
          >
            <View inert={true}>
              <GalleryCardPicture href={href} />
            </View>
            <View style={styles.cardName}>
              <Text numberOfLines={1} style={styles.name}>
                {name}
              </Text>
              <Icon
                color="mutedForeground"
                height={16}
                name="arrow-right"
                width={16}
              />
            </View>
          </HoverLink>
        )
      })}
    </View>
  )
}

interface PageEndProps {
  title: string
  sourceAddress: Href
}

// Where to go from here: the pages before and after this one, and its source.
export function PageEnd({ title, sourceAddress }: PageEndProps) {
  const pathname = usePathname()
  const { previous, next } = pickComponentNeighbors(componentLinks, pathname)
  const problemTitle = encodeURIComponent(title)

  return (
    <WindowBox id="page-end" style={styles.end} windowLooks={endLooks}>
      <View style={styles.side}>
        {previous != null && (
          <NeighborLink direction="previous" neighbor={previous} />
        )}
      </View>

      <WindowBox
        id="page-end-links"
        style={styles.pageLinks}
        windowLooks={pageLinksLooks}
      >
        <PageLink href={sourceAddress} icon="code" label={en.viewSource} />
        <PageLink
          href={`${githubUrl}/issues/new?title=${problemTitle}`}
          icon="flag"
          label={en.reportProblem}
        />
      </WindowBox>

      <View style={[styles.side, styles.nextSide]}>
        {next != null && <NeighborLink direction="next" neighbor={next} />}
      </View>
    </WindowBox>
  )
}

interface NeighborLinkProps {
  neighbor: DocsLink
  direction: 'previous' | 'next'
}

export function NeighborLink({ neighbor, direction }: NeighborLinkProps) {
  const isNext = direction == 'next'
  const directionWord = isNext ? en.nextControl : en.previousControl

  return (
    <HoverLink
      accessibilityLabel={`${directionWord} ${neighbor.label}`}
      href={neighbor.href}
      hoveredStyle={styles.hovered}
      style={[styles.neighbor, isNext && styles.nextNeighbor]}
    >
      {isNext == false && <Icon height={18} name="arrow-left" width={18} />}
      <View style={styles.neighborWords}>
        <Text style={[styles.direction, isNext && styles.endWords]}>
          {directionWord}
        </Text>
        <Text
          numberOfLines={1}
          style={[styles.name, isNext && styles.endWords]}
        >
          {neighbor.label}
        </Text>
      </View>
      {isNext && <Icon height={18} name="arrow-right" width={18} />}
    </HoverLink>
  )
}

interface PageLinkProps {
  href: Href
  icon: IconName
  label: string
}

function PageLink({ href, icon, label }: PageLinkProps) {
  return (
    <HoverLink
      href={href}
      hoveredStyle={styles.hovered}
      style={styles.pageLink}
    >
      <Icon color="mutedForeground" height={16} name={icon} width={16} />
      <Text style={styles.pageLinkLabel}>{label}</Text>
    </HoverLink>
  )
}

const styles = StyleSheet.create({
  card: {
    minWidth: 0,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 18,
    borderCurve: 'continuous',
    backgroundColor: design.background,
  },
  cardName: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingStart: 16,
    paddingEnd: 14,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: docsColors.hairline,
  },
  name: {
    flexShrink: 1,
    color: design.foreground,
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 21,
  },
  end: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginTop: 40,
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
  neighbor: {
    maxWidth: '100%',
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginStart: -12,
    paddingStart: 12,
    paddingEnd: 16,
    borderRadius: 13,
    borderCurve: 'continuous',
  },
  nextNeighbor: {
    marginStart: 0,
    marginEnd: -12,
    paddingStart: 16,
    paddingEnd: 12,
  },
  neighborWords: {
    flexShrink: 1,
    minWidth: 0,
  },
  direction: {
    color: design.mutedForeground,
    fontSize: 12,
    lineHeight: 17,
  },
  endWords: {
    textAlign: 'right',
  },
  hovered: {
    backgroundColor: docsColors.fill,
  },
  pageLinks: {
    flexDirection: 'row',
    gap: 4,
  },
  pageLink: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderCurve: 'continuous',
  },
  pageLinkLabel: {
    color: design.mutedForeground,
    fontSize: 13,
    fontWeight: '500',
  },
})

// On a phone the two links about the page stand under the neighbors.
const endLooks: WindowLook[] = [
  { below: narrowestWindowWithRow, look: { flexWrap: 'wrap' } },
]

const pageLinksLooks: WindowLook[] = [
  {
    below: narrowestWindowWithRow,
    look: { order: 1, flexBasis: '100%', justifyContent: 'center' },
  },
]
