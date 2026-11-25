import { type ReactElement, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { Button } from './button'
import { Calendar } from './calendar'
import { Entrance, type EntrancePreset } from './entrance'
import { HeaderNavigation } from './header-navigation'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './table'
import { TextField } from './text-field'
import { theme } from './theme'

export type InformationalPage =
  | 'tradeHistory'
  | 'tradeHistoryWide'
  | 'projectAssets'
  | 'orders'
  | 'ordersWide'
  | 'customerOverview'
  | 'customerDirectory'
  | 'calendarMonth'
  | 'calendarApplication'
  | 'personalCalendar'
  | 'messages'
  | 'messaging'
  | 'projectOverview'
  | 'projectDetails'
  | 'connections'
  | 'propertySearch'
  | 'profile'
  | 'profileWide'
  | 'contentEditor'

interface InformationalLink {
  name: string
  sublinks: readonly string[]
}

export interface InformationalHeader {
  closeMenuLabel: string
  currentCaption: string
  links: readonly InformationalLink[]
  menuLabel: string
  primaryAction: string
  productName: string
  secondaryAction: string
}

interface InformationalLine {
  key: string
  cells: readonly string[]
}

interface InformationalTable {
  title: string
  summary: string
  headings: readonly string[]
  lines: readonly InformationalLine[]
}

interface InformationalList {
  title: string
  names: readonly string[]
}

interface InformationalPerson {
  name: string
  firstLine: string
  secondLine: string
}

interface InformationalNote {
  title: string
  lines: readonly string[]
}

interface InformationalSearch {
  title: string
  label: string
  placeholder: string
  buttonLabel: string
  confirmation: string
}

interface InformationalProfile {
  name: string
  email: string
}

interface InformationalEditor {
  title: string
  label: string
  placeholder: string
}

interface InformationalMonth {
  title: string
}

export interface InformationalWords {
  tradeHistory: InformationalTable
  tradeHistoryWide: InformationalTable
  orders: InformationalTable
  ordersWide: InformationalTable
  customerDirectory: InformationalTable
  projectAssets: InformationalList
  connections: InformationalList
  customerOverview: InformationalPerson
  messages: InformationalNote
  messaging: InformationalNote
  projectOverview: InformationalNote
  projectDetails: InformationalNote
  propertySearch: InformationalSearch
  profile: InformationalProfile
  profileWide: InformationalProfile
  contentEditor: InformationalEditor
  calendarMonth: InformationalMonth
  calendarApplication: InformationalMonth
  personalCalendar: InformationalMonth
}

interface InformationalScreenProps {
  header: InformationalHeader
  page: InformationalPage
  words: InformationalWords
  entrance?: EntrancePreset
}

interface LedgerPaneProps {
  table: InformationalTable
}

interface NameListProps {
  isBoxed: boolean
  list: InformationalList
}

interface PersonPaneProps {
  person: InformationalPerson
}

interface NotePaneProps {
  isBoxed: boolean
  note: InformationalNote
}

interface ProfilePaneProps {
  isWide: boolean
  profile: InformationalProfile
}

interface PropertySearchPaneProps {
  search: InformationalSearch
}

interface ConfirmationLineProps {
  label: string | null
}

interface ContentEditorPaneProps {
  editor: InformationalEditor
}

interface DayCalendarProps {
  captionLayout: 'label' | 'dropdown'
  showToday: boolean
  title: string
}

function showHeading(heading: string) {
  return <TableHead key={heading}>{heading}</TableHead>
}

function showCell(label: string) {
  return <TableCell key={label}>{label}</TableCell>
}

function showLedgerLine(line: InformationalLine) {
  return <TableRow key={line.key}>{line.cells.map(showCell)}</TableRow>
}

function showListName(name: string) {
  return (
    <Text key={name} style={looks.line}>
      {name}
    </Text>
  )
}

function showNoteLine(line: string) {
  return (
    <Text key={line} style={looks.line}>
      {line}
    </Text>
  )
}

function LedgerPane({ table }: LedgerPaneProps) {
  return (
    <View style={looks.stack}>
      <Text accessibilityRole="header" style={looks.title}>
        {table.title}
      </Text>

      <Table>
        <TableHeader>
          <TableRow>{table.headings.map(showHeading)}</TableRow>
        </TableHeader>

        <TableBody>{table.lines.map(showLedgerLine)}</TableBody>

        <TableCaption>{table.summary}</TableCaption>
      </Table>
    </View>
  )
}

function NameList({ isBoxed, list }: NameListProps) {
  const listLook = pickBoxedLook(isBoxed)

  return (
    <View style={listLook}>
      <Text accessibilityRole="header" style={looks.title}>
        {list.title}
      </Text>

      {list.names.map(showListName)}
    </View>
  )
}

function PersonPane({ person }: PersonPaneProps) {
  return (
    <View style={looks.stack}>
      <Text accessibilityRole="header" style={looks.name}>
        {person.name}
      </Text>

      <Text style={looks.line}>{person.firstLine}</Text>

      <Text style={looks.line}>{person.secondLine}</Text>
    </View>
  )
}

function NotePane({ isBoxed, note }: NotePaneProps) {
  const noteLook = pickBoxedLook(isBoxed)

  return (
    <View style={noteLook}>
      <Text accessibilityRole="header" style={looks.title}>
        {note.title}
      </Text>

      {note.lines.map(showNoteLine)}
    </View>
  )
}

function ProfilePane({ isWide, profile }: ProfilePaneProps) {
  const profileLook = pickProfileLook(isWide)

  return (
    <View style={profileLook}>
      <Text accessibilityRole="header" style={looks.name}>
        {profile.name}
      </Text>

      <Text style={looks.line}>{profile.email}</Text>
    </View>
  )
}

function ConfirmationLine({ label }: ConfirmationLineProps) {
  const isHidden = label == null

  if (isHidden) {
    return null
  }

  return (
    <Text accessibilityLiveRegion="polite" style={looks.confirmation}>
      {label}
    </Text>
  )
}

function PropertySearchPane({ search }: PropertySearchPaneProps) {
  const [typedText, setTypedText] = useState('')
  const [confirmation, setConfirmation] = useState<string | null>(null)

  function handleType(nextTypedText: string) {
    setTypedText(nextTypedText)
  }

  function handleSearchPress() {
    const isSearchBlank = typedText == ''

    if (isSearchBlank) {
      setConfirmation(null)

      return
    }

    setConfirmation(search.confirmation)
  }

  return (
    <View style={looks.stack}>
      <Text accessibilityRole="header" style={looks.title}>
        {search.title}
      </Text>

      <TextField
        label={search.label}
        placeholder={search.placeholder}
        typedText={typedText}
        onType={handleType}
      />

      <Button label={search.buttonLabel} onPress={handleSearchPress} />

      <ConfirmationLine label={confirmation} />
    </View>
  )
}

function ContentEditorPane({ editor }: ContentEditorPaneProps) {
  const [typedText, setTypedText] = useState('')

  function handleType(nextTypedText: string) {
    setTypedText(nextTypedText)
  }

  return (
    <View style={looks.stack}>
      <Text accessibilityRole="header" style={looks.title}>
        {editor.title}
      </Text>

      <TextField
        label={editor.label}
        placeholder={editor.placeholder}
        typedText={typedText}
        onType={handleType}
      />
    </View>
  )
}

function DayCalendar({ captionLayout, showToday, title }: DayCalendarProps) {
  const [selectedDay, setSelectedDay] = useState<Date | null>(null)

  function handleDaySelect(day: Date) {
    setSelectedDay(day)
  }

  return (
    <View style={looks.stack}>
      <Text accessibilityRole="header" style={looks.title}>
        {title}
      </Text>

      <Calendar
        captionLayout={captionLayout}
        selected={selectedDay}
        showToday={showToday}
        onSelect={handleDaySelect}
      />
    </View>
  )
}

function showMain(
  page: InformationalPage,
  words: InformationalWords,
): ReactElement {
  switch (page) {
    case 'tradeHistory':
      return <LedgerPane table={words.tradeHistory} />

    case 'tradeHistoryWide':
      return <LedgerPane table={words.tradeHistoryWide} />

    case 'projectAssets':
      return <NameList isBoxed={false} list={words.projectAssets} />

    case 'orders':
      return <LedgerPane table={words.orders} />

    case 'ordersWide':
      return <LedgerPane table={words.ordersWide} />

    case 'customerOverview':
      return <PersonPane person={words.customerOverview} />

    case 'customerDirectory':
      return <LedgerPane table={words.customerDirectory} />

    case 'calendarMonth':
      return (
        <DayCalendar
          captionLayout="label"
          showToday={false}
          title={words.calendarMonth.title}
        />
      )

    case 'calendarApplication':
      return (
        <DayCalendar
          captionLayout="dropdown"
          showToday={false}
          title={words.calendarApplication.title}
        />
      )

    case 'personalCalendar':
      return (
        <DayCalendar
          captionLayout="label"
          showToday={true}
          title={words.personalCalendar.title}
        />
      )

    case 'messages':
      return <NotePane isBoxed={false} note={words.messages} />

    case 'messaging':
      return <NotePane isBoxed={true} note={words.messaging} />

    case 'projectOverview':
      return <NotePane isBoxed={false} note={words.projectOverview} />

    case 'projectDetails':
      return <NotePane isBoxed={true} note={words.projectDetails} />

    case 'connections':
      return <NameList isBoxed={true} list={words.connections} />

    case 'propertySearch':
      return <PropertySearchPane search={words.propertySearch} />

    case 'profile':
      return <ProfilePane isWide={false} profile={words.profile} />

    case 'profileWide':
      return <ProfilePane isWide={true} profile={words.profileWide} />

    case 'contentEditor':
      return <ContentEditorPane editor={words.contentEditor} />
  }
}

export function InformationalScreen({
  header,
  page,
  words,
  entrance = 'rise',
}: InformationalScreenProps) {
  const main = showMain(page, words)
  const mainLook = pickMainLook(page)

  return (
    <Entrance preset={entrance} style={looks.screen}>
      <View style={looks.screen}>
        <HeaderNavigation
          closeMenuLabel={header.closeMenuLabel}
          currentCaption={header.currentCaption}
          links={header.links}
          menuLabel={header.menuLabel}
          primaryAction={header.primaryAction}
          productName={header.productName}
          secondaryAction={header.secondaryAction}
          tier="simple"
        />

        <View style={mainLook}>{main}</View>
      </View>
    </Entrance>
  )
}

const hairlineWidth = 1

const looks = StyleSheet.create({
  screen: {
    width: '100%',
    backgroundColor: theme.background,
  },
  main: {
    width: '100%',
    maxWidth: theme.dialogMaxWidth,
    padding: theme.dialogPadding,
  },
  mainWide: {
    width: '100%',
    padding: theme.dialogPadding,
  },
  stack: {
    width: '100%',
    gap: theme.dialogGap,
  },
  boxed: {
    width: '100%',
    gap: theme.dialogGap,
    padding: theme.dialogPadding,
    borderWidth: hairlineWidth,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.card,
  },
  profile: {
    width: '100%',
    gap: theme.captionGap,
  },
  profileWide: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.dialogGap,
  },
  title: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '500',
  },
  name: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  line: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  confirmation: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
})

function readIsWidePage(page: InformationalPage): boolean {
  const isTradeWide = page == 'tradeHistoryWide'

  if (isTradeWide) {
    return true
  }

  const isOrdersWide = page == 'ordersWide'

  if (isOrdersWide) {
    return true
  }

  const isProfileWide = page == 'profileWide'

  if (isProfileWide) {
    return true
  }

  return false
}

function pickMainLook(page: InformationalPage) {
  const isWidePage = readIsWidePage(page)

  if (isWidePage) {
    return looks.mainWide
  }

  return looks.main
}

function pickBoxedLook(isBoxed: boolean) {
  const isInsideBox = isBoxed

  if (isInsideBox) {
    return looks.boxed
  }

  return looks.stack
}

function pickProfileLook(isWide: boolean) {
  const isSpread = isWide

  if (isSpread) {
    return looks.profileWide
  }

  return looks.profile
}
