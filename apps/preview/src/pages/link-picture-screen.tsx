import { type ReactNode, use, useState, useSyncExternalStore } from 'react'
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native'
import { BrandMark } from 'touchmade/brand-mark'
import { design } from 'touchmade/design'
import { Text } from 'touchmade/text'

import copy from '@/copy/home.json'
import {
  type CatalogueLiveEntry,
  catalogueEntries,
  pickLiveEntries,
} from '@/docs/catalogue'
import { docsColors } from '@/docs/docs-colors'
import { loadedSamples } from '@/docs/loaded-samples'
import en from '@/en.json'
import { SettingsPiece } from '@/home/settings-piece'
import { CalendarShowcase } from '@/pages/calendar-showcase'
import { CreditCardShowcase } from '@/pages/credit-card-showcase'
import { DayRingShowcase } from '@/pages/day-ring-showcase'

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
  const entry = pickLiveEntries(catalogueEntries).find(
    function isShown(liveEntry) {
      return liveEntry.href == `/components/${componentName}`
    },
  )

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
  entry: CatalogueLiveEntry
}

function ComponentPicture({ componentName, entry }: ComponentPictureProps) {
  use(loadedSamples.load(entry.href))

  const [Sample] = useState(function readLoadedSample() {
    return loadedSamples.find(entry.href)
  })
  const [sampleHeight, setSampleHeight] = useState(0)

  // A sample of a screen is the upper part of a phone, so it stands on the edge.
  const isPhone = entry.href.endsWith('-screen')

  // Drawn as large as on a poster, but a tall sample still fits.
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
          looks.sample,
          isPhone && looks.phone,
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
      <View style={looks.controls}>
        <View style={looks.column}>
          <CreditCardShowcase />
          <SettingsPiece />
        </View>
        <View style={[looks.column, looks.lowerColumn]}>
          <CalendarShowcase />
          <DayRingShowcase />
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
    <View id={`picture-${pictureName}`} style={looks.picture}>
      <View style={looks.words}>
        <View style={looks.brand}>
          <View style={looks.mark}>
            <BrandMark />
          </View>
          <Text style={looks.brandName}>{en.productName}</Text>
        </View>

        <View style={looks.names}>
          <Text style={looks.title}>{title}</Text>
          {line != null && <Text style={looks.line}>{line}</Text>}
        </View>
      </View>

      <View style={looks.stage}>{children}</View>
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

const looks = StyleSheet.create({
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
  mark: {
    transform: [{ scale: 1.6 }],
    marginStart: 8,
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
    fontWeight: '600',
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
