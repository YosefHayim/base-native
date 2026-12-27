import { CheckMark } from 'base-native/check-mark'
import { Checkbox } from 'base-native/checkbox'
import { design } from 'base-native/design'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from 'base-native/table'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import copy from '@/copy/table.json'
import {
  SampleBoard,
  SampleCase,
  SampleGroup,
  type SampleSpan,
} from '@/docs/sample-case'

const FULL_TABLE: SampleSpan = 'full'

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
  const noneSelected = 0

  const isNoneSelected = selectedCount == noneSelected

  if (isNoneSelected) {
    return null
  }

  const oneSelected = 1

  const isOneSelected = selectedCount == oneSelected

  if (isOneSelected) {
    return copy.oneSelected
  }

  const twoSelected = 2

  const isTwoSelected = selectedCount == twoSelected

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
      <TableCell style={looks.pickColumn}>
        <Checkbox
          checked={isChecked}
          entrance="none"
          onCheckedChange={handleCheckedChange}
        >
          <CheckMark color={design.primaryForeground} />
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

      <Table entrance="none">
        <TableHeader>
          <TableRow>
            <TableHead style={looks.pickColumn}>{copy.selectHeading}</TableHead>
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
      <Table entrance="none">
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
    <SampleBoard>
      <SampleGroup note={copy.rowsNote} title={copy.rowsTitle}>
        <SampleCase
          api={copy.selectionApi}
          name={copy.selectionName}
          span={FULL_TABLE}
        >
          <TableSelectionPreview />
        </SampleCase>

        <SampleCase api={copy.emptyApi} name={copy.emptyName} span={FULL_TABLE}>
          <TableEmptyPreview />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  pickColumn: {
    width: 52,
  },
  stack: {
    gap: design.dialogGap,
    width: '100%',
    alignItems: 'flex-start',
  },
  note: {
    color: design.foreground,
    fontSize: design.labelSize,
  },
  quietNote: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
})
