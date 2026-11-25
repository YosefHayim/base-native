import { Avatar, AvatarFallback } from 'base-native/avatar'
import { Button } from 'base-native/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from 'base-native/empty'
import { FileIcon } from 'base-native/file-icon'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import {
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'

import copy from '@/copy/empty.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const radiusLimit = 5
const radiusPairCount = 2
const sideCount = 2
const gridLineCount = 4

interface PersonMark {
  id: string
  letters: string
}

interface PersonMarksProps {
  people: readonly PersonMark[]
  style: StyleProp<ViewStyle>
}

interface ConfirmationLineProps {
  isVisible: boolean
  label: string
}

const radiusPeople = copy.people.slice(0, radiusLimit)
const radiusTop = radiusPeople.slice(0, radiusPairCount)
const radiusMiddle = radiusPeople.slice(
  radiusPairCount,
  radiusPairCount + radiusPairCount,
)
const radiusBottom = radiusPeople.slice(radiusPairCount + radiusPairCount)
const leftPeople = copy.people.slice(0, sideCount)
const rightPeople = copy.people.slice(sideCount, sideCount + sideCount)
const firstGridPeople = copy.people.slice(0, gridLineCount)
const secondGridPeople = copy.people.slice(
  gridLineCount,
  gridLineCount + gridLineCount,
)

function showPersonMark(personMark: PersonMark) {
  return (
    <Avatar entrance="none" key={personMark.id}>
      <AvatarFallback>{personMark.letters}</AvatarFallback>
    </Avatar>
  )
}

function PersonMarks({ people, style }: PersonMarksProps) {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={style}
    >
      {people.map(showPersonMark)}
    </View>
  )
}

function ConfirmationLine({ isVisible, label }: ConfirmationLineProps) {
  const isHidden = isVisible == false

  if (isHidden) {
    return null
  }

  return <Text style={looks.confirmation}>{label}</Text>
}

export function FeaturedIconEmpty() {
  const [isConfirmed, setIsConfirmed] = useState(false)

  function handleFeaturedActionPress() {
    setIsConfirmed(true)
  }

  return (
    <Empty entrance="none" style={looks.frame}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Text style={looks.mediaMark}>{copy.featuredMark}</Text>
        </EmptyMedia>

        <EmptyTitle>{copy.featuredTitle}</EmptyTitle>

        <EmptyDescription>{copy.featuredDescription}</EmptyDescription>
      </EmptyHeader>

      <EmptyContent>
        <Button
          entrance="none"
          label={copy.featuredAction}
          onPress={handleFeaturedActionPress}
        />

        <ConfirmationLine
          isVisible={isConfirmed}
          label={copy.featuredConfirmation}
        />
      </EmptyContent>
    </Empty>
  )
}

export function IllustrationEmpty() {
  return (
    <Empty entrance="none" style={looks.frame}>
      <EmptyHeader>
        <View style={looks.illustrationPlate} />

        <EmptyTitle>{copy.illustrationTitle}</EmptyTitle>

        <EmptyDescription>{copy.illustrationDescription}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}

export function FileIconEmpty() {
  return (
    <Empty entrance="none" style={looks.frame}>
      <EmptyHeader>
        <FileIcon entrance="none" kind="folder" />

        <EmptyTitle>{copy.fileTitle}</EmptyTitle>

        <EmptyDescription>{copy.fileDescription}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}

export function AvatarRadiusEmpty() {
  return (
    <Empty entrance="none" style={looks.frame}>
      <EmptyHeader>
        <View style={looks.cluster}>
          <PersonMarks people={radiusTop} style={looks.clusterLine} />

          <PersonMarks people={radiusMiddle} style={looks.clusterSpread} />

          <PersonMarks people={radiusBottom} style={looks.clusterLine} />
        </View>

        <EmptyTitle>{copy.radiusTitle}</EmptyTitle>

        <EmptyDescription>{copy.radiusDescription}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}

export function AvatarRowEmpty() {
  return (
    <Empty entrance="none" style={looks.frame}>
      <View style={looks.flank}>
        <PersonMarks people={leftPeople} style={looks.marks} />

        <View style={looks.middle}>
          <EmptyTitle>{copy.teamTitle}</EmptyTitle>
        </View>

        <PersonMarks people={rightPeople} style={looks.marks} />
      </View>

      <EmptyDescription>{copy.teamDescription}</EmptyDescription>
    </Empty>
  )
}

export function AvatarGridEmpty() {
  return (
    <Empty entrance="none" style={looks.frame}>
      <EmptyHeader>
        <View style={looks.grid}>
          <PersonMarks people={firstGridPeople} style={looks.gridLine} />

          <PersonMarks people={secondGridPeople} style={looks.gridLine} />
        </View>

        <EmptyTitle>{copy.gridTitle}</EmptyTitle>

        <EmptyDescription>{copy.gridDescription}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}

export function EmptyPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.framesNote} title={copy.framesTitle}>
        <SampleCase api={copy.featuredApi} name={copy.featuredName} span="half">
          <FeaturedIconEmpty />
        </SampleCase>

        <SampleCase api={copy.rowApi} name={copy.rowName} span="half">
          <AvatarRowEmpty />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const illustrationSide = 96
const clusterSpreadWidth = 168

const looks = StyleSheet.create({
  frame: {
    width: '100%',
    maxWidth: theme.dialogMaxWidth,
  },
  mediaMark: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '500',
  },
  confirmation: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    textAlign: 'center',
  },
  illustrationPlate: {
    width: illustrationSide,
    height: illustrationSide,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.secondary,
  },
  cluster: {
    alignItems: 'center',
    gap: theme.actionGap,
    width: '100%',
  },
  clusterLine: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: theme.dialogGap,
  },
  clusterSpread: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: clusterSpreadWidth,
  },
  flank: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.dialogGap,
    width: '100%',
  },
  marks: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.actionGap,
  },
  middle: {
    flexGrow: 1,
    flexShrink: 1,
    alignItems: 'center',
  },
  grid: {
    alignItems: 'center',
    gap: theme.actionGap,
    width: '100%',
  },
  gridLine: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: theme.actionGap,
  },
})
