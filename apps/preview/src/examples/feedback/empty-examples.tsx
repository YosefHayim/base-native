import { useState } from 'react'
import {
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'
import { Avatar, AvatarFallback } from 'touchmade/avatar'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from 'touchmade/empty'
import { FileIcon } from 'touchmade/file-icon'
import { Illustration } from 'touchmade/illustration'
import { PlusMark } from 'touchmade/marks'

import copy from '@/copy/empty.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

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

  return <Text style={styles.confirmation}>{label}</Text>
}

export function FeaturedIconEmpty() {
  const [isConfirmed, setIsConfirmed] = useState(false)

  function handleFeaturedActionPress() {
    setIsConfirmed(true)
  }

  return (
    <Empty entrance="none" style={styles.frame}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <PlusMark color={design.foreground} />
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
    <Empty entrance="none" style={styles.frame}>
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
    <Empty entrance="none" style={styles.frame}>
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
    <Empty entrance="none" style={styles.frame}>
      <EmptyHeader>
        <View style={styles.cluster}>
          <PersonMarks people={radiusTop} style={styles.clusterLine} />

          <PersonMarks people={radiusMiddle} style={styles.clusterSpread} />

          <PersonMarks people={radiusBottom} style={styles.clusterLine} />
        </View>

        <EmptyTitle>{copy.radiusTitle}</EmptyTitle>

        <EmptyDescription>{copy.radiusDescription}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}

export function AvatarRowEmpty() {
  return (
    <Empty entrance="none" style={styles.frame}>
      <View style={styles.flank}>
        <PersonMarks people={leftPeople} style={styles.marks} />

        <View style={styles.middle}>
          <EmptyTitle>{copy.teamTitle}</EmptyTitle>
        </View>

        <PersonMarks people={rightPeople} style={styles.marks} />
      </View>

      <EmptyDescription>{copy.teamDescription}</EmptyDescription>
    </Empty>
  )
}

export function AvatarGridEmpty() {
  return (
    <Empty entrance="none" style={styles.frame}>
      <EmptyHeader>
        <View style={styles.grid}>
          <PersonMarks people={firstGridPeople} style={styles.gridLine} />

          <PersonMarks people={secondGridPeople} style={styles.gridLine} />
        </View>

        <EmptyTitle>{copy.gridTitle}</EmptyTitle>

        <EmptyDescription>{copy.gridDescription}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}

export function EmptyExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.framesNote} title={copy.framesTitle}>
        <ExampleCase
          api={copy.featuredApi}
          name={copy.featuredName}
          span="half"
        >
          <FeaturedIconEmpty />
        </ExampleCase>

        <ExampleCase api={copy.rowApi} name={copy.rowName} span="half">
          <AvatarRowEmpty />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const clusterSpreadWidth = 168

const styles = StyleSheet.create({
  frame: {
    width: '100%',
    maxWidth: design.dialogMaxWidth,
  },
  confirmation: {
    color: design.foreground,
    fontSize: design.labelSize,
    textAlign: 'center',
  },
  cluster: {
    alignItems: 'center',
    gap: design.actionGap,
    width: '100%',
  },
  clusterLine: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: design.dialogGap,
  },
  clusterSpread: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: clusterSpreadWidth,
  },
  flank: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: design.dialogGap,
    width: '100%',
  },
  marks: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: design.actionGap,
  },
  middle: {
    flexGrow: 1,
    flexShrink: 1,
    alignItems: 'center',
  },
  grid: {
    alignItems: 'center',
    gap: design.actionGap,
    width: '100%',
  },
  gridLine: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: design.actionGap,
  },
})
