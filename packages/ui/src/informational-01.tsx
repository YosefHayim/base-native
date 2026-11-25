import { type ReactElement, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { Button } from './button'
import { Calendar } from './calendar'
import { Entrance, type EntrancePreset } from './entrance'
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from './sidebar'
import {
  Table,
  TableBody,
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
  | 'dataSources'
  | 'propertySearch'
  | 'profile'
  | 'profileWide'
  | 'contentEditor'

interface ScreenCell {
  id: string
  label: string
}

interface ScreenLine {
  id: string
  cells: readonly ScreenCell[]
}

interface InformationalCopy {
  sidebarTitle: string
  sidebarLinks: readonly string[]
  tradeTitle: string
  tradeHeadings: readonly string[]
  tradeLines: readonly ScreenLine[]
  assetTitle: string
  assetNames: readonly string[]
  orderTitle: string
  orderHeadings: readonly string[]
  orderLines: readonly ScreenLine[]
  customerName: string
  customerLines: readonly string[]
  directoryTitle: string
  directoryHeadings: readonly string[]
  directoryLines: readonly ScreenLine[]
  monthTitle: string
  applicationTitle: string
  personalTitle: string
  messageTitle: string
  messageLines: readonly string[]
  messagingTitle: string
  messagingLines: readonly string[]
  projectTitle: string
  projectLines: readonly string[]
  detailsTitle: string
  detailLines: readonly string[]
  listingTitle: string
  listingNames: readonly string[]
  searchTitle: string
  searchLabel: string
  searchPlaceholder: string
  searchAction: string
  searchConfirmation: string
  profileName: string
  profileLines: readonly string[]
  editorTitle: string
  editorLabel: string
  editorPlaceholder: string
}

interface InformationalScreenProps {
  copy: InformationalCopy
  page: InformationalPage
  entrance?: EntrancePreset
}

interface CopyProps {
  copy: InformationalCopy
}

interface LineTableProps {
  headings: readonly string[]
  lines: readonly ScreenLine[]
  title: string
}

interface StackedLinesProps {
  lines: readonly string[]
  title: string
}

interface MonthBoardProps {
  title: string
}

interface ConfirmationLineProps {
  line: string | null
}

function showHeading(heading: string) {
  return <TableHead key={heading}>{heading}</TableHead>
}

function showCell(cell: ScreenCell) {
  return <TableCell key={cell.id}>{cell.label}</TableCell>
}

function showLine(line: ScreenLine) {
  return <TableRow key={line.id}>{line.cells.map(showCell)}</TableRow>
}

function showPlainLine(line: string) {
  return (
    <Text key={line} style={looks.plainLine}>
      {line}
    </Text>
  )
}

function showSidebarLink(linkName: string) {
  return (
    <SidebarMenuItem key={linkName}>
      <SidebarMenuButton>{linkName}</SidebarMenuButton>
    </SidebarMenuItem>
  )
}

function ConfirmationLine({ line }: ConfirmationLineProps) {
  const isLineMissing = line == null

  if (isLineMissing) {
    return null
  }

  return (
    <Text accessibilityLiveRegion="polite" style={looks.confirmation}>
      {line}
    </Text>
  )
}

function LineTable({ headings, lines, title }: LineTableProps) {
  return (
    <View style={looks.stack}>
      <Text accessibilityRole="header" style={looks.title}>
        {title}
      </Text>

      <Table>
        <TableHeader>
          <TableRow>{headings.map(showHeading)}</TableRow>
        </TableHeader>

        <TableBody>{lines.map(showLine)}</TableBody>
      </Table>
    </View>
  )
}

function StackedLines({ lines, title }: StackedLinesProps) {
  return (
    <View style={looks.stack}>
      <Text accessibilityRole="header" style={looks.title}>
        {title}
      </Text>

      {lines.map(showPlainLine)}
    </View>
  )
}

function MonthBoard({ title }: MonthBoardProps) {
  return (
    <View style={looks.stack}>
      <Text accessibilityRole="header" style={looks.title}>
        {title}
      </Text>

      <Calendar />
    </View>
  )
}

function LotSearch({ copy }: CopyProps) {
  const [typedQuery, setTypedQuery] = useState('')
  const [confirmationLine, setConfirmationLine] = useState<string | null>(null)

  function handleType(nextTypedText: string) {
    setTypedQuery(nextTypedText)
  }

  function handleSearchPress() {
    setConfirmationLine(copy.searchConfirmation)
  }

  return (
    <View style={looks.stack}>
      <Text accessibilityRole="header" style={looks.title}>
        {copy.searchTitle}
      </Text>

      <TextField
        label={copy.searchLabel}
        placeholder={copy.searchPlaceholder}
        typedText={typedQuery}
        onType={handleType}
      />

      <Button label={copy.searchAction} onPress={handleSearchPress} />

      <ConfirmationLine line={confirmationLine} />
    </View>
  )
}

function NoteEditor({ copy }: CopyProps) {
  const [typedNote, setTypedNote] = useState('')

  function handleType(nextTypedText: string) {
    setTypedNote(nextTypedText)
  }

  return (
    <View style={looks.stack}>
      <Text accessibilityRole="header" style={looks.title}>
        {copy.editorTitle}
      </Text>

      <TextField
        label={copy.editorLabel}
        placeholder={copy.editorPlaceholder}
        typedText={typedNote}
        onType={handleType}
      />
    </View>
  )
}

function InformationalMain({
  copy,
  page,
}: InformationalScreenProps): ReactElement {
  switch (page) {
    case 'tradeHistory':
    case 'tradeHistoryWide':
      return (
        <LineTable
          headings={copy.tradeHeadings}
          lines={copy.tradeLines}
          title={copy.tradeTitle}
        />
      )

    case 'projectAssets':
      return <StackedLines lines={copy.assetNames} title={copy.assetTitle} />

    case 'orders':
    case 'ordersWide':
      return (
        <LineTable
          headings={copy.orderHeadings}
          lines={copy.orderLines}
          title={copy.orderTitle}
        />
      )

    case 'customerOverview':
      return (
        <StackedLines lines={copy.customerLines} title={copy.customerName} />
      )

    case 'customerDirectory':
      return (
        <LineTable
          headings={copy.directoryHeadings}
          lines={copy.directoryLines}
          title={copy.directoryTitle}
        />
      )

    case 'calendarMonth':
      return <MonthBoard title={copy.monthTitle} />

    case 'calendarApplication':
      return <MonthBoard title={copy.applicationTitle} />

    case 'personalCalendar':
      return <MonthBoard title={copy.personalTitle} />

    case 'messages':
      return (
        <StackedLines lines={copy.messageLines} title={copy.messageTitle} />
      )

    case 'messaging':
      return (
        <StackedLines lines={copy.messagingLines} title={copy.messagingTitle} />
      )

    case 'projectOverview':
      return (
        <StackedLines lines={copy.projectLines} title={copy.projectTitle} />
      )

    case 'projectDetails':
      return <StackedLines lines={copy.detailLines} title={copy.detailsTitle} />

    case 'dataSources':
      return (
        <StackedLines lines={copy.listingNames} title={copy.listingTitle} />
      )

    case 'propertySearch':
      return <LotSearch copy={copy} />

    case 'profile':
    case 'profileWide':
      return <StackedLines lines={copy.profileLines} title={copy.profileName} />

    case 'contentEditor':
      return <NoteEditor copy={copy} />
  }
}

export function InformationalScreen({
  copy,
  page,
  entrance = 'rise',
}: InformationalScreenProps): ReactElement {
  const isWide = isWidePage(page)
  const mainLook = pickMainLook(isWide)

  return (
    <Entrance preset={entrance} style={looks.screen}>
      <SidebarProvider style={looks.screen}>
        <Sidebar>
          <SidebarHeader>
            <Text style={looks.sidebarTitle}>{copy.sidebarTitle}</Text>
          </SidebarHeader>

          <SidebarContent>
            <SidebarMenu>{copy.sidebarLinks.map(showSidebarLink)}</SidebarMenu>
          </SidebarContent>
        </Sidebar>

        <SidebarInset style={looks.inset}>
          <SidebarTrigger />

          <View style={mainLook}>
            <InformationalMain copy={copy} page={page} />
          </View>
        </SidebarInset>
      </SidebarProvider>
    </Entrance>
  )
}

const narrowMaxWidth = 360
const screenMinHeight = 560

const looks = StyleSheet.create({
  screen: {
    alignSelf: 'stretch',
    width: '100%',
    minHeight: screenMinHeight,
  },
  inset: {
    flex: 1,
    padding: theme.dialogPadding,
    gap: theme.dialogGap,
  },
  mainNarrow: {
    width: '100%',
    maxWidth: narrowMaxWidth,
  },
  mainWide: {
    alignSelf: 'stretch',
    width: '100%',
  },
  sidebarTitle: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
  stack: {
    width: '100%',
    gap: theme.dialogGap,
  },
  title: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '500',
  },
  plainLine: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
  confirmation: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
})

function isWidePage(page: InformationalPage): boolean {
  switch (page) {
    case 'tradeHistoryWide':
    case 'ordersWide':
    case 'profileWide':
      return true

    case 'tradeHistory':
    case 'projectAssets':
    case 'orders':
    case 'customerOverview':
    case 'customerDirectory':
    case 'calendarMonth':
    case 'calendarApplication':
    case 'personalCalendar':
    case 'messages':
    case 'messaging':
    case 'projectOverview':
    case 'projectDetails':
    case 'dataSources':
    case 'propertySearch':
    case 'profile':
    case 'contentEditor':
      return false
  }
}

function pickMainLook(isWide: boolean) {
  const isMainWide = isWide

  if (isMainWide) {
    return looks.mainWide
  }

  return looks.mainNarrow
}
