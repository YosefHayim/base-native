import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { Calendar } from 'touchmade/calendar'
import { DirectionProvider } from 'touchmade/direction'
import { Field, FieldError } from 'touchmade/field'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from 'touchmade/form'
import { NumberField } from 'touchmade/number-field'
import { PaginationDots, PaginationLink } from 'touchmade/pagination'
import { Progress } from 'touchmade/progress'
import { RadioGroup, RadioGroupItem } from 'touchmade/radio-group'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from 'touchmade/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'touchmade/tabs'
import { TextField } from 'touchmade/text-field'
import { Textarea } from 'touchmade/textarea'

const WORDS = {
  guest: 'Guest',
  table: 'Table',
  rosa: 'Rosa',
  four: '4',
  today: 'Today',
  week: 'This week',
  month: 'This month',
  year: 'This year',
  mail: 'Email',
  missing: 'Write your email first',
  seats: 'Seats',
  largestTable: 'Our largest table has 12 seats',
  missingSeats: 'Say how many of you come',
  one: '1',
  two: '2',
}

const DOT_PAGES = [
  { caption: WORDS.one, label: WORDS.one },
  { caption: WORDS.two, label: WORDS.two },
]

const styles = StyleSheet.create({
  room: {
    gap: 16,
    width: 320,
    padding: 24,
  },
})

function ignoreChange() {
  return
}

function GuestTable() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{WORDS.guest}</TableHead>
          <TableHead>{WORDS.table}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>{WORDS.rosa}</TableCell>
          <TableCell>{WORDS.four}</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  )
}

interface PeriodTabsProps {
  orientation?: 'horizontal' | 'vertical'
}

function PeriodTabs({ orientation = 'horizontal' }: PeriodTabsProps) {
  return (
    <Tabs defaultValue="this week" orientation={orientation}>
      <TabsList>
        <TabsTrigger value="today">{WORDS.today}</TabsTrigger>
        <TabsTrigger value="this week">{WORDS.week}</TabsTrigger>
        <TabsTrigger disabled value="month">
          {WORDS.month}
        </TabsTrigger>
        <TabsTrigger value="year">{WORDS.year}</TabsTrigger>
      </TabsList>
      <TabsContent value="today">{WORDS.rosa}</TabsContent>
      <TabsContent value="this week">{WORDS.guest}</TabsContent>
      <TabsContent value="year">{WORDS.table}</TabsContent>
    </Tabs>
  )
}

function PeriodChoice() {
  return (
    <RadioGroup label={WORDS.table}>
      <RadioGroupItem value="today">{WORDS.today}</RadioGroupItem>
      <RadioGroupItem disabled value="week">
        {WORDS.week}
      </RadioGroupItem>
      <RadioGroupItem value="year">{WORDS.year}</RadioGroupItem>
    </RadioGroup>
  )
}

function EmailWithError() {
  const [email, setEmail] = useState('')
  let missingEmail: string | null = null

  if (email == '') {
    missingEmail = WORDS.missing
  }

  return (
    <View style={styles.room}>
      <Field invalid={missingEmail != null}>
        <TextField
          label={WORDS.mail}
          placeholder=""
          value={email}
          onChangeText={setEmail}
        />
        {missingEmail != null && <FieldError>{missingEmail}</FieldError>}
      </Field>

      <Form>
        <FormField error={missingEmail} name="reply">
          <FormItem>
            <FormControl>
              <Textarea invalid label={WORDS.guest} />
            </FormControl>
            <FormMessage />
          </FormItem>
        </FormField>
      </Form>
    </View>
  )
}

function SeatsWithError() {
  const [seats, setSeats] = useState<number | null>(null)

  return (
    <View style={styles.room}>
      <Field invalid={seats == null}>
        <NumberField
          description={WORDS.largestTable}
          label={WORDS.seats}
          value={seats}
          onValueChange={setSeats}
        />
        {seats == null && <FieldError>{WORDS.missingSeats}</FieldError>}
      </Field>
    </View>
  )
}

function ChosenPlaces() {
  return (
    <View style={styles.room}>
      <PaginationLink>{WORDS.one}</PaginationLink>
      <PaginationLink active>{WORDS.two}</PaginationLink>
      <PaginationDots
        currentLabel={WORDS.two}
        pages={DOT_PAGES}
        onPageChange={ignoreChange}
      />
      <Calendar mode="single" value={new Date(2026, 5, 12)} />
      <Progress label={WORDS.week} value={40} />
    </View>
  )
}

const meta = {
  title: 'Basic controls',
  component: GuestTable,
} satisfies Meta<typeof GuestTable>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function readTheTable({ canvas }: PlayStep) {
  await expect(canvas.getByRole('table')).toBeVisible()
  await expect(canvas.getAllByRole('row')).toHaveLength(2)
  await expect(canvas.getAllByRole('rowgroup')).toHaveLength(2)
  await expect(
    canvas.getByRole('columnheader', { name: WORDS.guest }),
  ).toBeVisible()
  await expect(canvas.getByRole('cell', { name: WORDS.rosa })).toBeVisible()
}

async function walkAlongTabs({ canvas, userEvent }: PlayStep) {
  const today = canvas.getByRole('tab', { name: WORDS.today })
  const week = canvas.getByRole('tab', { name: WORDS.week })
  const year = canvas.getByRole('tab', { name: WORDS.year })

  // One Tab reaches the open tab, and the next one leaves the list.
  await userEvent.tab()
  await expect(week).toHaveFocus()
  await expect(
    canvas.getByRole('tabpanel', { name: WORDS.week }),
  ).toHaveTextContent(WORDS.guest)

  await userEvent.keyboard('{ArrowRight}')
  await expect(year).toHaveFocus()
  await expect(year).toHaveAttribute('aria-selected', 'true')

  await userEvent.keyboard('{ArrowRight}')
  await expect(today).toHaveFocus()
  await userEvent.keyboard('{End}')
  await expect(year).toHaveFocus()
  await userEvent.keyboard('{ArrowDown}')
  await expect(year).toHaveFocus()

  await userEvent.tab()
  await expect(canvas.getByRole('tablist')).not.toContainElement(
    document.activeElement as HTMLElement,
  )
}

async function walkTabsFromTheRight({ canvas, userEvent }: PlayStep) {
  await userEvent.tab()
  await expect(canvas.getByRole('tab', { name: WORDS.week })).toHaveFocus()
  await userEvent.keyboard('{ArrowRight}')
  await expect(canvas.getByRole('tab', { name: WORDS.today })).toHaveFocus()
}

async function walkTabsDown({ canvas, userEvent }: PlayStep) {
  await expect(canvas.getByRole('tablist')).toHaveAttribute(
    'aria-orientation',
    'vertical',
  )
  await userEvent.tab()
  await userEvent.keyboard('{ArrowUp}')
  await expect(canvas.getByRole('tab', { name: WORDS.today })).toHaveFocus()
}

async function walkAlongChoices({ canvas, userEvent }: PlayStep) {
  const today = canvas.getByRole('radio', { name: WORDS.today })
  const year = canvas.getByRole('radio', { name: WORDS.year })

  // Nothing is chosen until the person chooses.
  await userEvent.tab()
  await expect(today).toHaveFocus()
  await expect(today).not.toBeChecked()

  await userEvent.keyboard(' ')
  await expect(today).toBeChecked()

  await userEvent.keyboard('{ArrowDown}')
  await expect(year).toHaveFocus()
  await expect(year).toBeChecked()

  await userEvent.keyboard('{ArrowRight}')
  await expect(today).toBeChecked()

  await userEvent.click(year)
  await userEvent.tab()
  await expect(today).not.toHaveFocus()
  await userEvent.tab({ shift: true })
  await expect(year).toHaveFocus()
}

async function hearTheErrorOfTheField({ canvas, userEvent }: PlayStep) {
  const email = canvas.getByRole('textbox', { name: WORDS.mail })
  const reply = canvas.getByRole('textbox', { name: WORDS.guest })

  await expect(email).toHaveAccessibleDescription(WORDS.missing)
  await expect(reply).toHaveAccessibleDescription(WORDS.missing)
  await expect(reply).toBeInvalid()

  await userEvent.type(email, 'rosa')
  await expect(email).not.toHaveAccessibleDescription()
  await expect(reply).not.toHaveAccessibleDescription()
}

// The field explains itself. An error comes on top and takes nothing away.
async function hearTheErrorAndTheOwnWords({ canvas, userEvent }: PlayStep) {
  const seats = canvas.getByLabelText(WORDS.seats)

  await expect(seats).toHaveAccessibleDescription(
    `${WORDS.largestTable} ${WORDS.missingSeats}`,
  )

  await userEvent.type(seats, '4')
  await userEvent.tab()
  await expect(canvas.queryByText(WORDS.missingSeats)).toBeNull()

  const ownWords = canvas.getByText(WORDS.largestTable)

  await waitFor(function expectOnlyTheOwnWords() {
    expect(seats).toHaveAttribute('aria-describedby', ownWords.id)
  })
  await expect(seats).toHaveAccessibleDescription(WORDS.largestTable)
}

async function hearWhatIsChosen({ canvas }: PlayStep) {
  await expect(canvas.getByRole('link', { name: WORDS.two })).toHaveAttribute(
    'aria-current',
    'page',
  )
  await expect(
    canvas.getByRole('link', { name: WORDS.one }),
  ).not.toHaveAttribute('aria-current', 'page')
  await expect(canvas.getByRole('button', { name: WORDS.two })).toHaveAttribute(
    'aria-current',
    'page',
  )

  const chosenDays = canvas.getAllByRole('button', { pressed: true })

  await expect(chosenDays).toHaveLength(1)
  await expect(chosenDays[0]).toHaveTextContent('12')
  await expect(
    canvas.getByRole('progressbar', { name: WORDS.week }),
  ).toBeVisible()
}

export const ATableIsReadAsATable: Story = { play: readTheTable }

export const ArrowKeysMoveBetweenTabs: Story = {
  render: function showTabs() {
    return <PeriodTabs />
  },
  play: walkAlongTabs,
}

export const ArrowKeysFollowRightToLeft: Story = {
  render: function showTabsFromTheRight() {
    return (
      <DirectionProvider direction="rtl">
        <PeriodTabs />
      </DirectionProvider>
    )
  },
  play: walkTabsFromTheRight,
}

export const ArrowKeysMoveDownAColumnOfTabs: Story = {
  render: function showTabsInAColumn() {
    return <PeriodTabs orientation="vertical" />
  },
  play: walkTabsDown,
}

export const ArrowKeysMoveBetweenChoices: Story = {
  render: PeriodChoice,
  play: walkAlongChoices,
}

export const AnErrorBelongsToItsField: Story = {
  render: EmailWithError,
  play: hearTheErrorOfTheField,
}

export const AnErrorLeavesTheOwnWordsOfTheField: Story = {
  render: SeatsWithError,
  play: hearTheErrorAndTheOwnWords,
}

export const TheChosenOneIsReadAsChosen: Story = {
  render: ChosenPlaces,
  play: hearWhatIsChosen,
}
