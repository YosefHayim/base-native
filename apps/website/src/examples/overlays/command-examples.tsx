import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Badge } from 'touchmade/badge'
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from 'touchmade/command'
import { design } from 'touchmade/design'
import { Icon, type IconName } from 'touchmade/icon'

import copy from '@/copy/command.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function CommandExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.jobsNote} title={copy.jobsTitle}>
        <ExampleCase api={copy.findApi} name={copy.findName} span="full">
          <FindAnything />
        </ExampleCase>

        <ExampleCase api={copy.changeApi} name={copy.changeName} span="half">
          <ChangeReservation />
        </ExampleCase>

        <ExampleCase api={copy.meaningApi} name={copy.meaningName} span="half">
          <SayWhatIsWrong />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

interface FoundRowProps {
  icon: IconName
  name: string
  detail: string
  onChoose: (name: string) => void
}

// The detail is part of the value, so "table 4" finds Rosa too.
function FoundRow({ icon, name, detail, onChoose }: FoundRowProps) {
  function chooseThis() {
    onChoose(name)
  }

  return (
    <CommandItem
      onPress={chooseThis}
      style={styles.row}
      value={`${name} ${detail}`}
    >
      <Icon color="mutedForeground" height={18} name={icon} width={18} />
      <Text style={styles.rowName}>{name}</Text>
      <CommandShortcut>{detail}</CommandShortcut>
    </CommandItem>
  )
}

export function FindAnything() {
  const [isOpen, setIsOpen] = useState(false)
  const [foundName, setFoundName] = useState(copy.findNothing)

  function openSearch() {
    setIsOpen(true)
  }

  function goTo(name: string) {
    setFoundName(name)
    setIsOpen(false)
  }

  return (
    <View style={styles.find}>
      <Pressable
        accessibilityRole="button"
        onPress={openSearch}
        style={styles.findButton}
      >
        <Icon color="mutedForeground" height={18} name="search" width={18} />
        <Text style={styles.findWords}>{copy.findOpen}</Text>
      </Pressable>

      <View style={styles.found}>
        <Text style={styles.time}>{copy.findOpenNow}</Text>
        <Text aria-live="polite" style={styles.foundName}>
          {foundName}
        </Text>
      </View>

      <CommandDialog
        description={copy.findDescription}
        onOpenChange={setIsOpen}
        open={isOpen}
        title={copy.findTitle}
      >
        <CommandInput placeholder={copy.findPlaceholder} style={styles.field} />

        <CommandList style={styles.list}>
          <CommandEmpty>{copy.findEmpty}</CommandEmpty>

          <CommandGroup>
            <Text style={styles.heading}>{copy.findTonight}</Text>

            {copy.findGuests.map(function showGuest(guest) {
              return (
                <FoundRow
                  detail={guest.detail}
                  icon="person"
                  key={guest.name}
                  name={guest.name}
                  onChoose={goTo}
                />
              )
            })}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup>
            <Text style={styles.heading}>{copy.findScreens}</Text>
            <FoundRow
              detail=""
              icon="map"
              name={copy.findFloor}
              onChoose={goTo}
            />
            <FoundRow
              detail=""
              icon="coins"
              name={copy.findTips}
              onChoose={goTo}
            />
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </View>
  )
}

export function ChangeReservation() {
  const [isSeated, setIsSeated] = useState(false)
  const [time, setTime] = useState(copy.changeTime)
  const isMoved = time == copy.changeLaterTime

  function seatGuests() {
    setIsSeated(true)
  }

  function moveToLater() {
    setTime(copy.changeLaterTime)
  }

  function startAgain() {
    setIsSeated(false)
    setTime(copy.changeTime)
  }

  return (
    <View style={styles.change}>
      <View style={styles.reservation}>
        <View style={styles.reservationWords}>
          <Text style={styles.guest}>{copy.changeGuest}</Text>
          <Text aria-live="polite" style={styles.time}>
            {time}
          </Text>
        </View>

        {isSeated && <Badge entrance="none">{copy.changeSeated}</Badge>}
        {isSeated == false && (
          <Badge entrance="none" variant="secondary">
            {copy.changeExpected}
          </Badge>
        )}
      </View>

      <Command entrance="none">
        <CommandInput placeholder={copy.changePlaceholder} />

        <CommandList>
          <CommandEmpty>{copy.changeEmpty}</CommandEmpty>

          <CommandGroup>
            <CommandItem
              disabled={isSeated}
              onPress={seatGuests}
              style={styles.row}
              value={copy.changeSeat}
            >
              <Icon height={18} name="check" width={18} />
              <Text style={styles.rowName}>{copy.changeSeat}</Text>
            </CommandItem>

            <CommandItem
              disabled={isSeated || isMoved}
              onPress={moveToLater}
              style={styles.row}
              value={copy.changeMove}
            >
              <Icon height={18} name="clock" width={18} />
              <Text style={styles.rowName}>{copy.changeMove}</Text>
            </CommandItem>

            <CommandItem
              disabled={isSeated == false && isMoved == false}
              onPress={startAgain}
              style={styles.row}
              value={copy.changeUndo}
            >
              <Icon height={18} name="undo" width={18} />
              <Text style={styles.rowName}>{copy.changeUndo}</Text>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </View>
  )
}

export function SayWhatIsWrong() {
  const [changedIds, setChangedIds] = useState<readonly string[]>([])

  return (
    <Command defaultQuery={copy.meaningQuery} entrance="none">
      <CommandInput placeholder={copy.meaningPlaceholder} />

      <CommandList>
        <CommandEmpty>{copy.meaningEmpty}</CommandEmpty>

        <CommandGroup>
          {copy.meaningRooms.map(function showSetting(setting) {
            const isChanged = changedIds.includes(setting.id)

            function changeSetting() {
              setChangedIds([...changedIds, setting.id])
            }

            return (
              <CommandItem
                disabled={isChanged}
                key={setting.id}
                onPress={changeSetting}
                style={styles.row}
                value={`${setting.name} ${setting.alsoCalled}`}
              >
                <Text style={styles.rowName}>{setting.name}</Text>
                {isChanged && <CommandShortcut>{setting.next}</CommandShortcut>}
                {isChanged == false && (
                  <CommandShortcut>{setting.now}</CommandShortcut>
                )}
              </CommandItem>
            )
          })}
        </CommandGroup>
      </CommandList>
    </Command>
  )
}

const styles = StyleSheet.create({
  find: {
    width: '100%',
    maxWidth: 420,
    gap: 12,
  },
  findButton: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
    gap: 10,
    paddingHorizontal: 14,
    borderRadius: design.radiusLarge,
    borderCurve: 'continuous',
    backgroundColor: design.secondary,
  },
  findWords: {
    flexShrink: 1,
    color: design.mutedForeground,
    fontSize: 15,
  },
  found: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 14,
  },
  foundName: {
    flexShrink: 1,
    color: design.foreground,
    fontSize: 14,
    fontWeight: '500',
  },
  // High enough that no row is cut in half.
  list: {
    maxHeight: 340,
  },
  field: {
    fontSize: 16,
  },
  heading: {
    paddingHorizontal: design.actionGap,
    paddingTop: 6,
    color: design.mutedForeground,
    fontSize: 12,
    fontWeight: '500',
  },
  row: {
    minHeight: 44,
  },
  rowName: {
    flexShrink: 1,
    color: design.foreground,
    fontSize: 14,
  },
  change: {
    width: '100%',
    gap: 16,
  },
  reservation: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  reservationWords: {
    flexShrink: 1,
    gap: 2,
  },
  guest: {
    color: design.foreground,
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  time: {
    color: design.mutedForeground,
    fontSize: 14,
    fontVariant: ['tabular-nums'],
  },
})
