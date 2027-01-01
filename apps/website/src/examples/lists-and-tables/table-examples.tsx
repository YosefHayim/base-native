import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { CheckMark } from 'touchmade/check-mark'
import { Checkbox } from 'touchmade/checkbox'
import { design } from 'touchmade/design'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from 'touchmade/table'
import copy from '@/copy/table.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
  type ExampleSpan,
} from '@/docs/component-page/example-case'

const FULL_TABLE: ExampleSpan = 'full'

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

  return <Text style={styles.note}>{countLabel}</Text>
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
      <TableCell style={styles.pickColumn}>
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

export function TableSelectionExample() {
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
    <View style={styles.stack}>
      <SelectedCount selectedCount={selectedNames.length} />

      <Table entrance="none">
        <TableHeader>
          <TableRow>
            <TableHead style={styles.pickColumn}>
              {copy.selectHeading}
            </TableHead>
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

export function TableEmptyExample() {
  return (
    <View style={styles.stack}>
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

      <Text style={styles.quietNote}>{copy.emptyMessage}</Text>
    </View>
  )
}

export function TableExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.rowsNote} title={copy.rowsTitle}>
        <ExampleCase
          api={copy.selectionApi}
          name={copy.selectionName}
          span={FULL_TABLE}
        >
          <TableSelectionExample />
        </ExampleCase>

        <ExampleCase
          api={copy.emptyApi}
          name={copy.emptyName}
          span={FULL_TABLE}
        >
          <TableEmptyExample />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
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
