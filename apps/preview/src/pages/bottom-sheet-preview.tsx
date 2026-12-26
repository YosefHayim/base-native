import { BottomSheet } from 'base-native/bottom-sheet'
import { Button } from 'base-native/button'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { FlatList, StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/bottom-sheet.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const ONE_STOP = [0.28]
const THREE_STOPS = [0.3, 0.6, 0.9]
const NEXT_STEP_STOP = 0.4
const EVERY_STEP_STOP = 0.8
const WALK_STOPS = [NEXT_STEP_STOP, EVERY_STEP_STOP]

interface Train {
  leaves: string
  platform: string
}

export function BottomSheetPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.stopsNote} title={copy.stopsTitle}>
        <SampleCase api={copy.oneApi} name={copy.oneName} span="half">
          <OrderSample />
        </SampleCase>

        <SampleCase api={copy.threeApi} name={copy.threeName} span="half">
          <DeparturesSample />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.appNote} title={copy.appTitle}>
        <SampleCase api={copy.appApi} name={copy.appName} span="half">
          <WalkSample />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function OrderSample() {
  const [isOpen, setIsOpen] = useState(false)

  function openSheet() {
    setIsOpen(true)
  }

  return (
    <>
      <Button
        entrance="none"
        label={copy.oneTrigger}
        variant="outline"
        onPress={openSheet}
      />

      <BottomSheet
        closeLabel={copy.close}
        open={isOpen}
        stops={ONE_STOP}
        title={copy.oneTitle}
        onOpenChange={setIsOpen}
      >
        <Text style={looks.line}>{copy.oneLine}</Text>
      </BottomSheet>
    </>
  )
}

function DeparturesSample() {
  const [isOpen, setIsOpen] = useState(false)

  function openSheet() {
    setIsOpen(true)
  }

  return (
    <>
      <Button
        entrance="none"
        label={copy.threeTrigger}
        variant="outline"
        onPress={openSheet}
      />

      <BottomSheet
        closeLabel={copy.close}
        open={isOpen}
        scrollable={false}
        stops={THREE_STOPS}
        title={copy.threeTitle}
        onOpenChange={setIsOpen}
      >
        <FlatList
          data={copy.threeTrains}
          keyExtractor={readTrainKey}
          renderItem={showTrain}
        />
      </BottomSheet>
    </>
  )
}

function readTrainKey(train: Train): string {
  return train.leaves
}

function showTrain({ item: train }: { item: Train }) {
  return (
    <View style={looks.train}>
      <Text style={looks.leaves}>{train.leaves}</Text>
      <Text style={looks.platform}>{train.platform}</Text>
    </View>
  )
}

function WalkSample() {
  const [isOpen, setIsOpen] = useState(false)
  const [stop, setStop] = useState(NEXT_STEP_STOP)

  function openSheet() {
    setStop(NEXT_STEP_STOP)
    setIsOpen(true)
  }

  function switchStop() {
    if (stop == EVERY_STEP_STOP) {
      setStop(NEXT_STEP_STOP)
      return
    }

    setStop(EVERY_STEP_STOP)
  }

  return (
    <>
      <Button
        entrance="none"
        label={copy.appTrigger}
        variant="outline"
        onPress={openSheet}
      />

      <BottomSheet
        closeLabel={copy.close}
        footer={
          <Button
            entrance="none"
            label={pickSwitchLabel(stop)}
            variant="secondary"
            onPress={switchStop}
          />
        }
        open={isOpen}
        stop={stop}
        stops={WALK_STOPS}
        title={copy.appSheetTitle}
        onOpenChange={setIsOpen}
        onStopChange={setStop}
      >
        {copy.appSteps.map(function showStep(step) {
          return (
            <Text key={step} style={looks.step}>
              {step}
            </Text>
          )
        })}
      </BottomSheet>
    </>
  )
}

function pickSwitchLabel(stop: number): string {
  if (stop == EVERY_STEP_STOP) {
    return copy.appLower
  }

  return copy.appRaise
}

const looks = StyleSheet.create({
  line: {
    color: theme.foreground,
    fontSize: 15,
    lineHeight: 23,
  },
  train: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 52,
    marginHorizontal: theme.dialogPadding,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  leaves: {
    color: theme.foreground,
    fontSize: 16,
    fontVariant: ['tabular-nums'],
    fontWeight: '500',
  },
  platform: {
    color: theme.mutedForeground,
    fontSize: 14,
  },
  step: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
    color: theme.foreground,
    fontSize: 15,
  },
})
