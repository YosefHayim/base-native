import { type ReactNode, use, useState, useSyncExternalStore } from 'react'
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { Text } from 'touchmade/text'

import { writeWithNumbers } from '@/compare/comparison'
import compareWords from '@/compare/words.json'
import { CalendarShowcase } from '@/components/dates-and-times/calendar/showcase'
import { DayRingShowcase } from '@/components/dates-and-times/day-ring/showcase'
import { SignaturePadShowcase } from '@/components/fields/signature-pad/showcase'
import { DepartureBoardShowcase } from '@/components/motion/departure-board/showcase'
import { CardWalletShowcase } from '@/components/play/card-wallet/showcase'
import { TurningMedalShowcase } from '@/components/play/turning-medal/showcase'
import { CreditCardShowcase } from '@/components/shop/credit-card/showcase'
import copy from '@/copy/home.json'
import { catalogueEntries } from '@/docs/catalogue/catalogue'
import type { CatalogueEntry } from '@/docs/catalogue/component-groups'
import { loadedCardPictures } from '@/docs/catalogue/loaded-card-pictures'
import { docsColors } from '@/docs/theme/docs-colors'
import en from '@/en.json'
import { SettingsPiece } from '@/home/settings-piece'

// The page /compare has a picture of its own too.
const COMPARISON = 'compare'

interface PictureFrameProps {
  pictureName: string
  title: string
  line?: string
  children: ReactNode
}

// Nobody links to this page. The build opens it and saves what it shows: the
// picture of the site, or of the component named behind the # in the address.
export function LinkPictureScreen() {
  const componentName = useSyncExternalStore(
    subscribeToAddress,
    readComponentName,
    readNoComponent,
  )
  const entry = catalogueEntries.find(function isShown({ href }) {
    return href == `/components/${componentName}`
  })

  if (componentName == COMPARISON) {
    return <ComparisonPicture />
  }

  if (entry == null) {
    return <SitePicture />
  }

  return (
    <ComponentPicture
      key={entry.href}
      componentName={componentName}
      entry={entry}
    />
  )
}

interface ComponentPictureProps {
  componentName: string
  entry: CatalogueEntry
}

function ComponentPicture({ componentName, entry }: ComponentPictureProps) {
  use(loadedCardPictures.load(entry.href))

  const [Sample] = useState(function readLoadedSample() {
    return loadedCardPictures.find(entry.href)
  })
  const [sampleHeight, setSampleHeight] = useState(0)

  // A card picture of a screen is the upper part of a phone, so it stands on the edge.
  const isPhone = entry.href.endsWith('-screen')

  // Drawn as large as on a poster, but a tall picture still fits.
  const fittingScale = TALLEST_SAMPLE / sampleHeight
  const scale = Math.min(LARGEST_SCALE, fittingScale)

  function measureSample(event: LayoutChangeEvent) {
    setSampleHeight(event.nativeEvent.layout.height)
  }

  return (
    <PictureFrame
      line={copy.title}
      pictureName={componentName}
      title={entry.name}
    >
      <View
        style={[
          styles.sample,
          isPhone && styles.phone,
          { transform: [{ scale }] },
        ]}
        onLayout={measureSample}
      >
        {Sample != null && <Sample />}
      </View>
    </PictureFrame>
  )
}

function SitePicture() {
  return (
    <PictureFrame
      pictureName="site"
      title={`${copy.headline}\n${copy.headlineEnd}`}
    >
      <View style={styles.controls}>
        <View style={styles.column}>
          <CreditCardShowcase />
          <SettingsPiece />
        </View>
        <View style={[styles.column, styles.lowerColumn]}>
          <CalendarShowcase />
          <DayRingShowcase />
        </View>
      </View>
    </PictureFrame>
  )
}

function ComparisonPicture() {
  return (
    <PictureFrame
      line={writeWithNumbers(compareWords.packages.title)}
      pictureName={COMPARISON}
      title={compareWords.hero.title}
    >
      <View style={styles.controls}>
        <View style={styles.column}>
          <TurningMedalShowcase />
          <SignaturePadShowcase />
        </View>
        <View style={[styles.column, styles.lowerColumn]}>
          <CardWalletShowcase />
          <DepartureBoardShowcase />
        </View>
      </View>
    </PictureFrame>
  )
}

function PictureFrame({
  pictureName,
  title,
  line,
  children,
}: PictureFrameProps) {
  return (
    <View id={`picture-${pictureName}`} style={styles.picture}>
      <View style={styles.words}>
        <View style={styles.brand}>
          <img
            alt=""
            className="picture-brand-icon"
            height={BRAND_ICON_SIZE}
            src="/apple-touch-icon.png"
            style={brandIconStyle}
            width={BRAND_ICON_SIZE}
          />
          <Text style={styles.brandName}>{en.productName}</Text>
        </View>

        <View style={styles.names}>
          <Text style={styles.title}>{title}</Text>
          {line != null && <Text style={styles.line}>{line}</Text>}
        </View>
      </View>

      <View style={styles.stage}>{children}</View>
    </View>
  )
}

function subscribeToAddress(showNewComponent: () => void) {
  window.addEventListener('hashchange', showNewComponent)

  return function stopListening() {
    window.removeEventListener('hashchange', showNewComponent)
  }
}

function readComponentName() {
  return window.location.hash.replace('#', '')
}

function readNoComponent() {
  return ''
}

const LARGEST_SCALE = 2.2
const TALLEST_SAMPLE = 540
const BRAND_ICON_SIZE = 56
const brandIconStyle = { borderRadius: 13 }

const styles = StyleSheet.create({
  // The size that WhatsApp, Slack and X ask for.
  picture: {
    width: 1200,
    height: 630,
    flexDirection: 'row',
    overflow: 'hidden',
    backgroundColor: docsColors.stage,
  },
  words: {
    width: 500,
    justifyContent: 'space-between',
    paddingStart: 60,
    paddingEnd: 20,
    paddingVertical: 56,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  brandName: {
    color: design.foreground,
    fontSize: 30,
    fontWeight: '600',
    letterSpacing: -0.6,
  },
  names: {
    gap: 20,
  },
  title: {
    color: design.foreground,
    fontSize: 60,
    fontWeight: '400',
    letterSpacing: -2,
    lineHeight: 66,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 26,
    lineHeight: 36,
  },
  stage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: design.background,
  },
  // As wide as on the cards of the components page.
  sample: {
    width: 240,
    alignItems: 'center',
    justifyContent: 'center',
  },
  phone: {
    position: 'absolute',
    bottom: 0,
    transformOrigin: 'bottom',
  },
  // Two columns of the wall on the front page. They run out of the picture.
  controls: {
    height: '100%',
    flexDirection: 'row',
    gap: 24,
    paddingTop: 48,
  },
  column: {
    width: 316,
    gap: 24,
  },
  lowerColumn: {
    marginTop: 48,
  },
})
