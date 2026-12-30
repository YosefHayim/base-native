import type { Meta, StoryObj } from '@storybook/react-native'
import { type ReactNode, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { expect } from 'storybook/test'
import { Badge } from 'touchmade/badge'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { Progress as PortionTrack } from 'touchmade/progress'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from 'touchmade/table'

import copy from '@/copy/table.json'
import {
  TableEmptyExample,
  TableSelectionExample,
} from '@/examples/lists-and-tables/table-examples'

interface InvoiceLine {
  invoice: string
  status: string
}

const invoiceLines: readonly InvoiceLine[] = [
  {
    invoice: copy.firstInvoice,
    status: copy.firstStatus,
  },
  {
    invoice: copy.secondInvoice,
    status: copy.secondStatus,
  },
]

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

interface SharePerson {
  name: string
  role: string
  shareLabel: string | null
}

const sharePeople: readonly SharePerson[] = [
  {
    name: copy.firstPersonName,
    role: copy.firstPersonRole,
    shareLabel: null,
  },
  {
    name: copy.secondPersonName,
    role: copy.secondPersonRole,
    shareLabel: copy.secondShare,
  },
  {
    name: copy.thirdPersonName,
    role: copy.thirdPersonRole,
    shareLabel: copy.thirdShare,
  },
]

function showHeading(heading: string) {
  return <TableHead key={heading}>{heading}</TableHead>
}

function showInvoiceCell(label: string) {
  return <TableCell key={label}>{label}</TableCell>
}

function showInvoiceLine(invoiceLine: InvoiceLine) {
  const cellLabels = [invoiceLine.invoice, invoiceLine.status]

  return (
    <TableRow key={invoiceLine.invoice}>
      {cellLabels.map(showInvoiceCell)}
    </TableRow>
  )
}

function InvoiceTable() {
  const columnHeadings = [copy.invoiceHeading, copy.statusHeading]

  return (
    <Table>
      <TableHeader>
        <TableRow>{columnHeadings.map(showHeading)}</TableRow>
      </TableHeader>

      <TableBody>{invoiceLines.map(showInvoiceLine)}</TableBody>

      <TableCaption>{copy.caption}</TableCaption>
    </Table>
  )
}

function showDeskPerson(person: DeskPerson) {
  return (
    <TableRow key={person.name}>
      <TableCell>{person.name}</TableCell>
      <TableCell>{person.role}</TableCell>
      <TableCell>{person.desk}</TableCell>
    </TableRow>
  )
}

interface DeskHeaderProps {
  nameControl: ReactNode | null
}

function DeskHeader({ nameControl }: DeskHeaderProps) {
  const isControlMissing = nameControl == null

  if (isControlMissing) {
    return (
      <TableHeader>
        <TableRow>
          <TableHead>{copy.nameHeading}</TableHead>
          <TableHead>{copy.roleHeading}</TableHead>
          <TableHead>{copy.deskHeading}</TableHead>
        </TableRow>
      </TableHeader>
    )
  }

  return (
    <TableHeader>
      <TableRow>
        <TableHead>{nameControl}</TableHead>
        <TableHead>{copy.roleHeading}</TableHead>
        <TableHead>{copy.deskHeading}</TableHead>
      </TableRow>
    </TableHeader>
  )
}

interface PeopleTableProps {
  size?: 'md' | 'sm'
  look?: 'default' | 'divided' | 'striped'
}

function PeopleTable({ size = 'md', look = 'default' }: PeopleTableProps) {
  const lines = deskPeople.map(showDeskPerson)

  return (
    <Table variant={look} size={size}>
      <DeskHeader nameControl={null} />
      <TableBody>{lines}</TableBody>
    </Table>
  )
}

function CardTable() {
  return (
    <View style={styles.card}>
      <View style={styles.cardHeading}>
        <Text style={styles.cardTitle}>{copy.cardTitle}</Text>
        <Badge variant="secondary">{copy.cardCount}</Badge>
      </View>

      <Text style={styles.cardLine}>{copy.cardLine}</Text>

      <PeopleTable />
    </View>
  )
}

interface NameHeadingProps {
  onSort: () => void
}

function NameHeading({ onSort }: NameHeadingProps) {
  return (
    <Pressable
      accessibilityLabel={copy.nameHeading}
      accessibilityRole="button"
      onPress={onSort}
    >
      <Text style={styles.namePress}>{copy.nameHeading}</Text>
    </Pressable>
  )
}

function SortedTable() {
  const [caption, setCaption] = useState(copy.unsortedWord)

  function sortNames() {
    setCaption(copy.ascendingWord)
  }

  const lines = deskPeople.map(showDeskPerson)
  const nameControl = <NameHeading onSort={sortNames} />

  return (
    <Table>
      <DeskHeader nameControl={nameControl} />
      <TableBody>{lines}</TableBody>
      <TableCaption>{caption}</TableCaption>
    </Table>
  )
}

interface ActionPersonProps {
  person: DeskPerson
  onRemove: (personName: string) => void
}

function ActionPerson({ person, onRemove }: ActionPersonProps) {
  function handleDeletePress() {
    onRemove(person.name)
  }

  return (
    <TableRow>
      <TableCell>{person.name}</TableCell>
      <TableCell>{person.role}</TableCell>
      <TableCell>{person.desk}</TableCell>

      <TableCell>
        <View style={styles.actions}>
          <Button label={copy.edit} size="sm" variant="ghost" />

          <Button
            label={copy.delete}
            onPress={handleDeletePress}
            size="sm"
            variant="ghost"
          />
        </View>
      </TableCell>
    </TableRow>
  )
}

function readRemovalNote(removedName: string | null): string | null {
  const isStillThere = removedName == null

  if (isStillThere) {
    return null
  }

  const isFirst = removedName == copy.firstPersonName

  if (isFirst) {
    return copy.firstRemoval
  }

  const isSecond = removedName == copy.secondPersonName

  if (isSecond) {
    return copy.secondRemoval
  }

  return copy.thirdRemoval
}

interface RemovalNoteProps {
  removedName: string | null
}

function RemovalNote({ removedName }: RemovalNoteProps) {
  const note = readRemovalNote(removedName)
  const isNoteMissing = note == null

  if (isNoteMissing) {
    return null
  }

  return <Text style={styles.note}>{note}</Text>
}

function ActionsTable() {
  const [removedName, setRemovedName] = useState<string | null>(null)

  function removePerson(personName: string) {
    setRemovedName(personName)
  }

  function showActionPerson(person: DeskPerson) {
    return (
      <ActionPerson key={person.name} onRemove={removePerson} person={person} />
    )
  }

  const lines = deskPeople.map(showActionPerson)

  return (
    <View style={styles.stack}>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{copy.nameHeading}</TableHead>
            <TableHead>{copy.roleHeading}</TableHead>
            <TableHead>{copy.deskHeading}</TableHead>
            <TableHead>{copy.actionsHeading}</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>{lines}</TableBody>
      </Table>

      <RemovalNote removedName={removedName} />
    </View>
  )
}

interface ShareCellProps {
  person: SharePerson
}

function ShareCell({ person }: ShareCellProps) {
  const isTrack = person.shareLabel == null

  if (isTrack) {
    return (
      <TableCell>
        <PortionTrack style={styles.progress} value={copy.filledShare} />
      </TableCell>
    )
  }

  return <TableCell>{person.shareLabel}</TableCell>
}

function showSharePerson(person: SharePerson) {
  return (
    <TableRow key={person.name}>
      <TableCell>{person.name}</TableCell>
      <TableCell>{person.role}</TableCell>
      <ShareCell person={person} />
    </TableRow>
  )
}

function ProgressTable() {
  const lines = sharePeople.map(showSharePerson)

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{copy.nameHeading}</TableHead>
          <TableHead>{copy.roleHeading}</TableHead>
          <TableHead>{copy.shareHeading}</TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>{lines}</TableBody>
    </Table>
  )
}

function FailedTable() {
  return (
    <View style={styles.stack}>
      <Table>
        <DeskHeader nameControl={null} />
        <TableBody>{null}</TableBody>
      </Table>

      <Text style={styles.quietNote}>{copy.failedLine}</Text>

      <Button label={copy.refresh} variant="outline" />
    </View>
  )
}

interface InviteNoteProps {
  isInviteReady: boolean
}

function InviteNote({ isInviteReady }: InviteNoteProps) {
  const isWaiting = isInviteReady == false

  if (isWaiting) {
    return null
  }

  return <Text style={styles.note}>{copy.inviteConfirmation}</Text>
}

function InviteTable() {
  const [isInviteReady, setIsInviteReady] = useState(false)

  function markInviteReady() {
    setIsInviteReady(true)
  }

  return (
    <View style={styles.stack}>
      <Table>
        <DeskHeader nameControl={null} />
        <TableBody>{null}</TableBody>
      </Table>

      <Button label={copy.inviteAction} onPress={markInviteReady} />

      <InviteNote isInviteReady={isInviteReady} />
    </View>
  )
}

function showSmall() {
  return <PeopleTable size="sm" />
}

function showDivided() {
  return <PeopleTable look="divided" />
}

function showStriped() {
  return <PeopleTable look="striped" />
}

function showCard() {
  return <CardTable />
}

function showSelection() {
  return <TableSelectionExample />
}

function showSorted() {
  return <SortedTable />
}

function showActions() {
  return <ActionsTable />
}

function showProgress() {
  return <ProgressTable />
}

function showEmptySearch() {
  return <TableEmptyExample />
}

function showFailed() {
  return <FailedTable />
}

function showInvite() {
  return <InviteTable />
}

const meta = {
  title: 'Table',
  component: InvoiceTable,
} satisfies Meta<typeof InvoiceTable>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function isMissingControl(
  control: HTMLElement | undefined,
): control is undefined {
  return control == null
}

function readPresentControl(control: HTMLElement | undefined): HTMLElement {
  if (isMissingControl(control)) {
    throw new Error('missing control')
  }

  return control
}

async function pressTheFirstBox({ canvas, userEvent }: PlayStep) {
  const hiddenCount = canvas.queryByText(copy.oneSelected)

  await expect(hiddenCount).toBeNull()

  const boxes = canvas.getAllByRole('checkbox')
  const firstBox = readPresentControl(boxes[0])

  await userEvent.click(firstBox)

  const selectedCount = canvas.getByText(copy.oneSelected)

  await expect(selectedCount).toBeVisible()
}

async function sortByName({ canvas, userEvent }: PlayStep) {
  const unsortedCaption = canvas.getByText(copy.unsortedWord)

  await expect(unsortedCaption).toBeVisible()

  const nameColumn = canvas.getByRole('button', { name: copy.nameHeading })

  await userEvent.click(nameColumn)

  const ascendingCaption = canvas.getByText(copy.ascendingWord)

  await expect(ascendingCaption).toBeVisible()

  const hiddenUnsorted = canvas.queryByText(copy.unsortedWord)

  await expect(hiddenUnsorted).toBeNull()
}

async function pressTheFirstDelete({ canvas, userEvent }: PlayStep) {
  const hiddenNote = canvas.queryByText(copy.firstRemoval)

  await expect(hiddenNote).toBeNull()

  const deleteButtons = canvas.getAllByRole('button', { name: copy.delete })
  const firstDelete = readPresentControl(deleteButtons[0])

  await userEvent.click(firstDelete)

  const removalNote = canvas.getByText(copy.firstRemoval)

  await expect(removalNote).toBeVisible()
}

async function pressInvite({ canvas, userEvent }: PlayStep) {
  const hiddenNote = canvas.queryByText(copy.inviteConfirmation)

  await expect(hiddenNote).toBeNull()

  const inviteButton = canvas.getByRole('button', { name: copy.inviteAction })

  await userEvent.click(inviteButton)

  const inviteNote = canvas.getByText(copy.inviteConfirmation)

  await expect(inviteNote).toBeVisible()
}

export const Composed: Story = {}

export const Small: Story = {
  render: showSmall,
}

export const Divided: Story = {
  render: showDivided,
}

export const Striped: Story = {
  render: showStriped,
}

export const Card: Story = {
  render: showCard,
}

export const Selection: Story = {
  render: showSelection,
  play: pressTheFirstBox,
}

export const Sorted: Story = {
  render: showSorted,
  play: sortByName,
}

export const Actions: Story = {
  render: showActions,
  play: pressTheFirstDelete,
}

export const Progress: Story = {
  render: showProgress,
}

export const Empty: Story = {
  render: showEmptySearch,
}

export const Failed: Story = {
  render: showFailed,
}

export const Invite: Story = {
  render: showInvite,
  play: pressInvite,
}

const LONG_WORD = 'Donaudampfschifffahrtsgesellschaft'

function showFilledCells() {
  return (
    <View style={styles.narrowPlace}>
      <Table entrance="none">
        <TableBody>
          <TableRow>
            <TableCell>{LONG_WORD}</TableCell>

            <TableCell>
              <Text style={styles.amount}>120</Text>
            </TableCell>

            <TableCell>
              <View style={styles.bar} testID="bar" />
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </View>
  )
}

function readCell(node: Element): DOMRect {
  const cell = node.closest('[role="cell"]')

  if (cell == null) {
    throw new Error('It stands in no cell.')
  }

  return cell.getBoundingClientRect()
}

async function fillsItsCells({ canvas }: PlayStep) {
  const longWord = canvas.getByText(LONG_WORD)
  const amount = canvas.getByText('120')
  const bar = canvas.getByTestId('bar')

  await expect(longWord.getBoundingClientRect().right).toBeLessThanOrEqual(
    readCell(longWord).right,
  )

  for (const part of [amount, bar]) {
    const { width } = part.getBoundingClientRect()
    const cellPadding = 2 * design.actionGap

    await expect(width).toBeCloseTo(readCell(part).width - cellPadding, 0)
  }
}

export const PartsFillTheirCells: Story = {
  render: showFilledCells,
  play: fillsItsCells,
}

const cardBorderWidth = 1
const progressWidth = 120

const styles = StyleSheet.create({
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
  card: {
    gap: design.captionGap,
    width: '100%',
    maxWidth: design.dialogMaxWidth,
    padding: design.dialogPadding,
    borderWidth: cardBorderWidth,
    borderColor: design.border,
    borderRadius: design.radiusLarge,
    backgroundColor: design.card,
  },
  cardHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: design.actionGap,
  },
  cardTitle: {
    color: design.foreground,
    fontSize: design.titleSize,
    fontWeight: '500',
  },
  cardLine: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: design.actionGap,
  },
  namePress: {
    color: design.foreground,
    fontSize: design.labelSize,
    fontWeight: '500',
  },
  progress: {
    width: progressWidth,
  },
  narrowPlace: {
    width: 320,
  },
  amount: {
    textAlign: 'right',
  },
  bar: {
    height: 6,
    backgroundColor: design.foreground,
  },
})
