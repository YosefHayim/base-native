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
import { Illustration } from 'base-native/illustration'
import { PlusMark } from 'base-native/marks'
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

const RADIUS_PAIR_COUNT = 2
const SIDE_COUNT = 2
const GRID_LINE_COUNT = 4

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

const radiusPeople = copy.people.slice(0, 5)
const radiusTop = radiusPeople.slice(0, RADIUS_PAIR_COUNT)
const radiusMiddle = radiusPeople.slice(
  RADIUS_PAIR_COUNT,
  RADIUS_PAIR_COUNT + RADIUS_PAIR_COUNT,
)
const radiusBottom = radiusPeople.slice(RADIUS_PAIR_COUNT + RADIUS_PAIR_COUNT)
const leftPeople = copy.people.slice(0, SIDE_COUNT)
const rightPeople = copy.people.slice(SIDE_COUNT, SIDE_COUNT + SIDE_COUNT)
const firstGridPeople = copy.people.slice(0, GRID_LINE_COUNT)
const secondGridPeople = copy.people.slice(
  GRID_LINE_COUNT,
  GRID_LINE_COUNT + GRID_LINE_COUNT,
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
          <PlusMark color={theme.foreground} />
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
        <Illustration entrance="none" size="sm" subject="box" />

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

const looks = StyleSheet.create({
  frame: {
    width: '100%',
    maxWidth: theme.dialogMaxWidth,
  },
  confirmation: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    textAlign: 'center',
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
    width: 168,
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
