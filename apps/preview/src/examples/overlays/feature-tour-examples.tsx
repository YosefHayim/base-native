import { type RefObject, useRef, useState } from 'react'
import { StyleSheet, Text, View, type ViewInstance } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { FeatureTour } from 'touchmade/feature-tour'

import copy from '@/copy/feature-tour.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

interface TourPartProps {
  name: string
  partRef: RefObject<ViewInstance | null>
}

export function FeatureTourExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.startNote} title={copy.startTitle}>
        <ExampleCase api={copy.plainApi} name={copy.plainName} span="half">
          <OneStepTour />
        </ExampleCase>

        <ExampleCase api={copy.laterApi} name={copy.laterName} span="half">
          <LaterStepTour />
        </ExampleCase>

        <ExampleCase api={copy.wordsApi} name={copy.wordsName} span="half">
          <GermanTour />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function OneStepTour() {
  const [isOpen, setIsOpen] = useState(false)
  const exportPart = useRef<ViewInstance>(null)

  function handleStart() {
    setIsOpen(true)
  }

  return (
    <View style={styles.example}>
      <TourPart name={copy.plainButton} partRef={exportPart} />

      <Button
        entrance="none"
        label={copy.plainStart}
        onPress={handleStart}
        size="sm"
        variant="outline"
      />

      <FeatureTour
        words={{ done: copy.plainDone }}
        onOpenChange={setIsOpen}
        open={isOpen}
        steps={[
          {
            target: exportPart,
            title: copy.plainStepTitle,
            text: copy.plainStepText,
          },
        ]}
      />
    </View>
  )
}

function LaterStepTour() {
  const [isOpen, setIsOpen] = useState(false)
  const clientsPart = useRef<ViewInstance>(null)
  const projectsPart = useRef<ViewInstance>(null)
  const hoursPart = useRef<ViewInstance>(null)

  const [clientsName = '', projectsName = '', hoursName = ''] = copy.laterParts
  const [clientsStep, projectsStep, hoursStep] = copy.laterSteps

  function handleStart() {
    setIsOpen(true)
  }

  if (clientsStep == null || projectsStep == null || hoursStep == null) {
    return null
  }

  return (
    <View style={styles.example}>
      <View style={styles.parts}>
        <TourPart name={clientsName} partRef={clientsPart} />
        <TourPart name={projectsName} partRef={projectsPart} />
        <TourPart name={hoursName} partRef={hoursPart} />
      </View>

      <Button
        entrance="none"
        label={copy.laterStart}
        onPress={handleStart}
        size="sm"
        variant="outline"
      />

      <FeatureTour
        defaultStep={1}
        onOpenChange={setIsOpen}
        open={isOpen}
        steps={[
          { target: clientsPart, ...clientsStep },
          { target: projectsPart, ...projectsStep },
          { target: hoursPart, ...hoursStep },
        ]}
      />
    </View>
  )
}

function GermanTour() {
  const [isOpen, setIsOpen] = useState(false)
  const searchPart = useRef<ViewInstance>(null)
  const accountPart = useRef<ViewInstance>(null)

  const [searchName = '', accountName = ''] = copy.german.parts
  const [searchStep, accountStep] = copy.german.steps

  function handleStart() {
    setIsOpen(true)
  }

  if (searchStep == null || accountStep == null) {
    return null
  }

  return (
    <View style={styles.example}>
      <View style={styles.parts}>
        <TourPart name={searchName} partRef={searchPart} />
        <TourPart name={accountName} partRef={accountPart} />
      </View>

      <Button
        entrance="none"
        label={copy.german.start}
        onPress={handleStart}
        size="sm"
        variant="outline"
      />

      <FeatureTour
        words={{
          back: copy.german.back,
          progress: writeGermanProgress,
          done: copy.german.done,
          next: copy.german.next,
          skip: copy.german.skip,
        }}
        onOpenChange={setIsOpen}
        open={isOpen}
        steps={[
          { target: searchPart, ...searchStep },
          { target: accountPart, ...accountStep },
        ]}
      />
    </View>
  )
}

function TourPart({ name, partRef }: TourPartProps) {
  return (
    <View collapsable={false} ref={partRef} style={styles.part}>
      <Text style={styles.partName}>{name}</Text>
    </View>
  )
}

function writeGermanProgress(stepNumber: number, stepCount: number) {
  return `${copy.german.progressWord} ${stepNumber}/${stepCount}`
}

const styles = StyleSheet.create({
  example: {
    alignItems: 'center',
    gap: 20,
  },
  parts: {
    flexDirection: 'row',
    gap: 8,
  },
  part: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: design.radiusMedium,
    borderCurve: 'continuous',
    backgroundColor: design.accent,
  },
  partName: {
    color: design.foreground,
    fontSize: design.labelSize,
  },
})
