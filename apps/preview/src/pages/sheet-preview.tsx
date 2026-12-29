import { useState } from 'react'
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { CheckMark } from 'touchmade/check-mark'
import { design } from 'touchmade/design'
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from 'touchmade/sheet'

import copy from '@/copy/sheet.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const CUP_PRICE = 4.5
const THREE_STOPS = [0.3, 0.6, 0.9]
const NEXT_STEP_STOP = 0.4
const EVERY_STEP_STOP = 0.8
const WALK_STOPS = [NEXT_STEP_STOP, EVERY_STEP_STOP]

interface Train {
  leaves: string
  platform: string
}

interface TriggerProps {
  label: string
}

interface FilterRowProps {
  filter: string
}

export function SheetPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.sidesNote} title={copy.sidesTitle}>
        <SampleCase api={copy.bottomApi} name={copy.bottomName} span="half">
          <AmountSample />
        </SampleCase>

        <SampleCase api={copy.rightApi} name={copy.rightName} span="half">
          <FiltersSample />
        </SampleCase>

        <SampleCase api={copy.leftApi} name={copy.leftName} span="half">
          <MenuSample />
        </SampleCase>

        <SampleCase api={copy.topApi} name={copy.topName} span="half">
          <OrderSample />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.stopsNote} title={copy.stopsTitle}>
        <SampleCase api={copy.threeApi} name={copy.threeName} span="half">
          <DeparturesSample />
        </SampleCase>

        <SampleCase api={copy.appApi} name={copy.appName} span="half">
          <WalkSample />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function Trigger({ label }: TriggerProps) {
  return (
    <SheetTrigger style={looks.trigger}>
      <Text style={looks.triggerLabel}>{label}</Text>
    </SheetTrigger>
  )
}

function AmountSample() {
  const [isOpen, setIsOpen] = useState(false)
  const [cups, setCups] = useState(1)

  const total = cups * CUP_PRICE

  function takeOneLess() {
    setCups(cups - 1)
  }

  function addOne() {
    setCups(cups + 1)
  }

  function closeSheet() {
    setIsOpen(false)
  }

  return (
    <Sheet entrance="none" open={isOpen} onOpenChange={setIsOpen}>
      <Trigger label={copy.bottomTrigger} />

      <SheetContent words={{ close: copy.close }}>
        <SheetHeader>
          <SheetTitle>{copy.drink}</SheetTitle>
          <SheetDescription>{copy.price}</SheetDescription>
        </SheetHeader>

        <View style={looks.counter}>
          <Button
            disabled={cups == 1}
            entrance="none"
            label={copy.fewer}
            variant="outline"
            onPress={takeOneLess}
          />
          <Text style={looks.cups}>{cups}</Text>
          <Button
            entrance="none"
            label={copy.more}
            variant="outline"
            onPress={addOne}
          />
        </View>

        <SheetFooter>
          <Button
            entrance="none"
            label={`${copy.updateOrder} · $${total.toFixed(2)}`}
            onPress={closeSheet}
          />
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

function FiltersSample() {
  const [isOpen, setIsOpen] = useState(false)

  function closeSheet() {
    setIsOpen(false)
  }

  return (
    <Sheet entrance="none" open={isOpen} onOpenChange={setIsOpen}>
      <Trigger label={copy.rightTrigger} />

      <SheetContent words={{ close: copy.close }} side="right">
        <SheetHeader>
          <SheetTitle>{copy.filtersTitle}</SheetTitle>
          <SheetDescription>{copy.filtersDescription}</SheetDescription>
        </SheetHeader>

        <View>
          {copy.filters.map(function showFilter(filter) {
            return <FilterRow filter={filter} key={filter} />
          })}
        </View>

        <SheetFooter>
          <Button entrance="none" label={copy.apply} onPress={closeSheet} />
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

function FilterRow({ filter }: FilterRowProps) {
  const [isChosen, setIsChosen] = useState(filter == copy.filters[0])

  function switchFilter() {
    setIsChosen(isChosen == false)
  }

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: isChosen }}
      style={looks.row}
      onPress={switchFilter}
    >
      <Text style={looks.rowWords}>{filter}</Text>
      {isChosen && <CheckMark color={design.foreground} />}
    </Pressable>
  )
}

function MenuSample() {
  return (
    <Sheet entrance="none">
      <Trigger label={copy.leftTrigger} />

      <SheetContent words={{ close: copy.close }} side="left" size="sm">
        <SheetHeader>
          <SheetTitle>{copy.leftTitle}</SheetTitle>
        </SheetHeader>

        <View>
          {copy.shelves.map(function showShelf(shelf) {
            return (
              <SheetClose key={shelf} style={looks.row}>
                <Text style={looks.rowWords}>{shelf}</Text>
              </SheetClose>
            )
          })}
        </View>
      </SheetContent>
    </Sheet>
  )
}

function OrderSample() {
  return (
    <Sheet entrance="none">
      <Trigger label={copy.topTrigger} />

      <SheetContent words={{ close: copy.close }} side="top">
        <SheetHeader>
          <SheetTitle>{copy.topTitle}</SheetTitle>
        </SheetHeader>

        <Text style={looks.line}>{copy.topLine}</Text>
      </SheetContent>
    </Sheet>
  )
}

function DeparturesSample() {
  return (
    <Sheet entrance="none">
      <Trigger label={copy.threeTrigger} />

      <SheetContent words={{ close: copy.close }} stops={THREE_STOPS}>
        <SheetHeader>
          <SheetTitle>{copy.threeTitle}</SheetTitle>
        </SheetHeader>

        <SheetBody scrollable={false}>
          <FlatList
            data={copy.threeTrains}
            keyExtractor={readTrainKey}
            renderItem={showTrain}
          />
        </SheetBody>
      </SheetContent>
    </Sheet>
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
  const [stop, setStop] = useState(NEXT_STEP_STOP)

  function switchStop() {
    if (stop == EVERY_STEP_STOP) {
      setStop(NEXT_STEP_STOP)
      return
    }

    setStop(EVERY_STEP_STOP)
  }

  return (
    <Sheet entrance="none">
      <Trigger label={copy.appTrigger} />

      <SheetContent
        words={{ close: copy.close }}
        stop={stop}
        stops={WALK_STOPS}
        onStopChange={setStop}
      >
        <SheetHeader>
          <SheetTitle>{copy.appSheetTitle}</SheetTitle>
        </SheetHeader>

        <SheetBody>
          {copy.appSteps.map(function showStep(step) {
            return (
              <Text key={step} style={looks.step}>
                {step}
              </Text>
            )
          })}
        </SheetBody>

        <SheetFooter>
          <Button
            entrance="none"
            label={pickSwitchLabel(stop)}
            variant="secondary"
            onPress={switchStop}
          />
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

function pickSwitchLabel(stop: number): string {
  if (stop == EVERY_STEP_STOP) {
    return copy.appLower
  }

  return copy.appRaise
}

const looks = StyleSheet.create({
  trigger: {
    minHeight: 44,
    paddingHorizontal: design.buttonPaddingHorizontal,
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: design.radiusMedium,
    backgroundColor: design.background,
  },
  triggerLabel: {
    color: design.foreground,
    fontSize: design.labelSize,
    fontWeight: '500',
  },
  counter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
    paddingVertical: 12,
  },
  cups: {
    minWidth: 32,
    color: design.foreground,
    fontSize: 24,
    fontVariant: ['tabular-nums'],
    fontWeight: '600',
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 48,
    borderBottomWidth: 1,
    borderBottomColor: design.border,
  },
  rowWords: {
    color: design.foreground,
    fontSize: 15,
  },
  line: {
    color: design.foreground,
    fontSize: 15,
    lineHeight: 23,
  },
  train: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 52,
    marginHorizontal: design.dialogPadding,
    borderBottomWidth: 1,
    borderBottomColor: design.border,
  },
  leaves: {
    color: design.foreground,
    fontSize: 16,
    fontVariant: ['tabular-nums'],
    fontWeight: '500',
  },
  platform: {
    color: design.mutedForeground,
    fontSize: 14,
  },
  step: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: design.border,
    color: design.foreground,
    fontSize: 15,
  },
})
