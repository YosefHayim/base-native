import { Checkbox } from 'base-native/checkbox'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from 'base-native/table'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/table.json'

interface DeskPerson {
  name: string
  role: string
  desk: string
}

const deskPeople: readonly DeskPerson[] = [
  {
    name: copy.firstPersonName,
    role: copy.firstPersonRole,
    desk: copy.firstPersonDesk,
  },
  {
    name: copy.secondPersonName,
    role: copy.secondPersonRole,
    desk: copy.secondPersonDesk,
  },
  {
    name: copy.thirdPersonName,
    role: copy.thirdPersonRole,
    desk: copy.thirdPersonDesk,
  },
]

function readSelectedCount(selectedCount: number): string | null {
  const isNoneSelected = selectedCount == 0

  if (isNoneSelected) {
    return null
  }

  const isOneSelected = selectedCount == 1

  if (isOneSelected) {
    return copy.oneSelected
  }

  const isTwoSelected = selectedCount == 2

  if (isTwoSelected) {
    return copy.twoSelected
  }

  return copy.threeSelected
}

interface SelectedCountProps {
  selectedCount: number
}

function SelectedCount({ selectedCount }: SelectedCountProps) {
  const countLabel = readSelectedCount(selectedCount)
  const isCountHidden = countLabel == null

  if (isCountHidden) {
    return null
  }

  return <Text style={looks.note}>{countLabel}</Text>
}

interface SelectablePersonProps {
  person: DeskPerson
  isChecked: boolean
  onToggle: (personName: string, checked: boolean) => void
}

function SelectablePerson({
  person,
  isChecked,
  onToggle,
}: SelectablePersonProps) {
  function handleCheckedChange(checked: boolean) {
    onToggle(person.name, checked)
  }

  return (
    <TableRow selected={isChecked}>
      <TableCell>
        <Checkbox checked={isChecked} onCheckedChange={handleCheckedChange}>
          {copy.checkedMark}
        </Checkbox>
      </TableCell>

      <TableCell>{person.name}</TableCell>
      <TableCell>{person.role}</TableCell>
      <TableCell>{person.desk}</TableCell>
    </TableRow>
  )
}

export function TableSelectionPreview() {
  const [selectedNames, setSelectedNames] = useState<readonly string[]>([])

  function selectPerson(personName: string, checked: boolean) {
    function keepOther(name: string) {
      return name != personName
    }

    const remainingNames = selectedNames.filter(keepOther)
    const isNowChecked = checked

    if (isNowChecked) {
      const nextNames = [...remainingNames, personName]

      setSelectedNames(nextNames)

      return
    }

    setSelectedNames(remainingNames)
  }

  function showSelectablePerson(person: DeskPerson) {
    const isChecked = selectedNames.includes(person.name)

    return (
      <SelectablePerson
        isChecked={isChecked}
        key={person.name}
        onToggle={selectPerson}
        person={person}
      />
    )
  }

  const lines = deskPeople.map(showSelectablePerson)

  return (
    <View style={looks.stack}>
      <SelectedCount selectedCount={selectedNames.length} />

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{copy.selectHeading}</TableHead>
            <TableHead>{copy.nameHeading}</TableHead>
            <TableHead>{copy.roleHeading}</TableHead>
            <TableHead>{copy.deskHeading}</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>{lines}</TableBody>
      </Table>
    </View>
  )
}

export function TableEmptyPreview() {
  return (
    <View style={looks.stack}>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{copy.nameHeading}</TableHead>
            <TableHead>{copy.roleHeading}</TableHead>
            <TableHead>{copy.deskHeading}</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>{null}</TableBody>
      </Table>

      <Text style={looks.quietNote}>{copy.emptyMessage}</Text>
    </View>
  )
}

export function TablePreview() {
  return (
    <View style={looks.stack}>
      <TableSelectionPreview />
      <TableEmptyPreview />
    </View>
  )
}

const looks = StyleSheet.create({
  stack: {
    gap: theme.dialogGap,
    width: '100%',
    alignItems: 'flex-start',
  },
  note: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
  quietNote: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})
