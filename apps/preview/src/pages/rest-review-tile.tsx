import { theme } from 'base-native/theme'
import { Component, type ReactNode, Suspense, useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/rest-review.json'
import { catalogueEntries, pickLiveEntries } from '@/docs/catalogue'
import { docsColors } from '@/docs/docs-colors'
import { HoverLink } from '@/docs/hover-link'
import type { ReviewedControl } from '@/pages/rest-review-showcases'

export const reviewScrollerId = 'rest-review'

interface ReviewTileProps {
  control: ReviewedControl
  isWide: boolean
}

interface BrokenControlGuardProps {
  children: ReactNode
}

interface BrokenControlGuardState {
  hasFailed: boolean
}

export function ReviewTile({ control, isWide }: ReviewTileProps) {
  const { Showcase, href, number } = control
  const stageId = `stage-${number}`
  const isNear = useIsNear(stageId)

  const entry = pickLiveEntries(catalogueEntries).find(
    function isShownControl(liveEntry) {
      return liveEntry.href == href
    },
  )

  return (
    <View style={[looks.tile, isWide && looks.halfTile]}>
      <View style={looks.heading}>
        <Text style={looks.number}>{number}</Text>
        <Text aria-level={3} role="heading" style={looks.name}>
          {entry?.name}
        </Text>

        <HoverLink
          href={href}
          hoveredStyle={looks.hoveredLink}
          style={looks.link}
        >
          <Text style={looks.linkLabel}>{copy.openPage}</Text>
        </HoverLink>
      </View>

      <View id={stageId} style={looks.stage}>
        {isNear && (
          <BrokenControlGuard>
            <Suspense fallback={null}>
              <Showcase />
            </Suspense>
          </BrokenControlGuard>
        )}
      </View>
    </View>
  )
}

function useIsNear(stageId: string) {
  const [isNear, setIsNear] = useState(false)

  useEffect(
    function loadWhenNear() {
      const stage = document.getElementById(stageId)

      if (stage == null) {
        return
      }

      function showWhenNear(entries: IntersectionObserverEntry[]) {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsNear(true)
            observer.disconnect()
          }
        }
      }

      const observer = new IntersectionObserver(showWhenNear, {
        root: document.getElementById(reviewScrollerId),
        rootMargin: '700px 0px',
      })

      observer.observe(stage)

      return function stopWatching() {
        observer.disconnect()
      }
    },
    [stageId],
  )

  return isNear
}

// One broken control must not take the other 34 with it.
class BrokenControlGuard extends Component<
  BrokenControlGuardProps,
  BrokenControlGuardState
> {
  override state: BrokenControlGuardState = { hasFailed: false }

  static getDerivedStateFromError(): BrokenControlGuardState {
    return { hasFailed: true }
  }

  override render() {
    if (this.state.hasFailed) {
      return <Text style={looks.linkLabel}>{copy.broken}</Text>
    }

    return this.props.children
  }
}

const looks = StyleSheet.create({
  tile: {
    width: '100%',
    gap: 12,
  },
  halfTile: {
    width: '48.8%',
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  number: {
    color: theme.mutedForeground,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
  },
  name: {
    flex: 1,
    color: theme.foreground,
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  link: {
    marginEnd: -10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: theme.radiusMedium,
  },
  hoveredLink: {
    backgroundColor: docsColors.accentSoft,
  },
  linkLabel: {
    color: docsColors.accent,
    fontSize: 14,
    fontWeight: '500',
  },
  stage: {
    flexGrow: 1,
    minHeight: 460,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    paddingHorizontal: 20,
    paddingVertical: 40,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 20,
    borderCurve: 'continuous',
    backgroundColor: docsColors.stage,
  },
})
