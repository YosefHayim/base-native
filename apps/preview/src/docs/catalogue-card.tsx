import { theme } from 'base-native/theme'
import { Link } from 'expo-router'
import type { ReactElement, ReactNode } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import en from '../en.json'
import type {
  CatalogueEntry,
  CatalogueHref,
  CatalogueLiveEntry,
} from './catalogue'
import { AccordionSample } from './samples/accordion-sample'
import { AlertDialogSample } from './samples/alert-dialog-sample'
import { AlertSample } from './samples/alert-sample'
import { ButtonSample } from './samples/button-sample'
import { CalendarSample } from './samples/calendar-sample'
import { ChartSample } from './samples/chart-sample'
import { SampleFrame } from './samples/sample-frame'

export const cataloguePageGap = 28
export const cataloguePageMaxWidth = 1040
export const catalogueGridGap = 16

interface CatalogueCardProps {
  entry: CatalogueEntry
}

interface CardTitleProps {
  entry: CatalogueEntry
}

function CardTitle({ entry }: CardTitleProps) {
  const isGenericLine = entry.line == en.catalogueReadyLine
  if (isGenericLine) {
    return <Text style={looks.title}>{entry.name}</Text>
  }

  return (
    <>
      <Text style={looks.title}>{entry.name}</Text>
      <Text style={looks.subtitle}>{entry.line}</Text>
    </>
  )
}

interface LiveCatalogueCardProps {
  entry: CatalogueLiveEntry
}

function pickCatalogueSample(href: CatalogueHref): ReactNode {
  const isButtonCard = href == '/components/button'

  if (isButtonCard) {
    return <ButtonSample />
  }

  const isAlertDialogCard = href == '/components/alert-dialog'

  if (isAlertDialogCard) {
    return <AlertDialogSample />
  }

  const isAlertCard = href == '/components/alert'

  if (isAlertCard) {
    return <AlertSample />
  }

  const isAccordionCard = href == '/components/accordion'

  if (isAccordionCard) {
    return <AccordionSample />
  }

  const isChartCard = href == '/components/chart'

  if (isChartCard) {
    return <ChartSample />
  }

  const isCalendarCard = href == '/components/calendar'

  if (isCalendarCard) {
    return <CalendarSample />
  }

  return null
}

function LiveCatalogueCard({ entry }: LiveCatalogueCardProps) {
  const sample = pickCatalogueSample(entry.href)
  const hasNoSample = sample == null

  if (hasNoSample) {
    return (
      <Link href={entry.href} asChild>
        <Pressable style={chosenCardLook}>
          <CardTitle entry={entry} />
        </Pressable>
      </Link>
    )
  }

  return (
    <Link href={entry.href} asChild>
      <Pressable style={chosenCardLook}>
        <SampleFrame>{sample}</SampleFrame>
        <CardTitle entry={entry} />
      </Pressable>
    </Link>
  )
}

export function CatalogueCard({ entry }: CatalogueCardProps): ReactElement {
  switch (entry.kind) {
    case 'coming':
      return (
        <View style={chosenCardLook}>
          <CardTitle entry={entry} />
        </View>
      )

    case 'live':
      return <LiveCatalogueCard entry={entry} />
  }
}

const cardMinWidth = 220

const looks = StyleSheet.create({
  card: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: cardMinWidth,
    gap: theme.captionGap,
    paddingVertical: 20,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.background,
  },
  title: {
    color: theme.foreground,
    fontSize: theme.bodySize,
    fontWeight: '600',
  },
  subtitle: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})

// Slot copies the style object, and a stylesheet id does not spread.
const chosenCardLook = StyleSheet.flatten(looks.card)
