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
} from 'base-native/command'
import { design } from 'base-native/design'
import { type ReactElement, type ReactNode, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import copy from '@/copy/command.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface CommandPart {
  commandKey: string
  commandName: string
  onPick: () => void
  shortcut: string
}

interface PickedCommandProps {
  pickedName: string | null
}

interface PersonChoice {
  personKey: string
  personName: string
  role: string
  mark: string
}

interface ActionChoice {
  actionKey: string
  actionName: string
  detail: string
  shortcut: string
  mark: string
}

interface ConnectionChoice {
  connectionKey: string
  connectionName: string
  detail: string
  statusLabel: string
  mark: string
}

interface CommandMenuShellProps {
  children: ReactNode
  emptyLabel?: string
  footer?: string | null
  startingQuery?: string
}

interface MenuFooterProps {
  footer: string | null
}

interface CommandGroupBlockProps {
  children: ReactNode
  heading: string
}

interface MenuWithDetailProps {
  children: ReactNode
  detail: string
  title: string
}

interface DetailPaneProps {
  detail: string
  title: string
}

interface CommandLayout {
  api: string
  caption: string
  layoutKey: string
  Menu: () => ReactElement
}

const recentPeople: readonly PersonChoice[] = [
  {
    personKey: 'ada',
    personName: copy.userAda,
    role: copy.userAdaRole,
    mark: copy.userAdaMark,
  },
  {
    personKey: 'noah',
    personName: copy.userNoah,
    role: copy.userNoahRole,
    mark: copy.userNoahMark,
  },
]

const teamPeople: readonly PersonChoice[] = [
  {
    personKey: 'mina',
    personName: copy.userMina,
    role: copy.userMinaRole,
    mark: copy.userMinaMark,
  },
]

const everyPerson: readonly PersonChoice[] = [...recentPeople, ...teamPeople]

const actionChoices: readonly ActionChoice[] = [
  {
    actionKey: 'new-page',
    actionName: copy.actionNewPage,
    detail: copy.actionNewPageDetail,
    shortcut: copy.actionNewPageShortcut,
    mark: copy.actionNewPageMark,
  },
  {
    actionKey: 'invite',
    actionName: copy.actionInvite,
    detail: copy.actionInviteDetail,
    shortcut: copy.actionInviteShortcut,
    mark: copy.actionInviteMark,
  },
  {
    actionKey: 'pin',
    actionName: copy.actionPin,
    detail: copy.actionPinDetail,
    shortcut: copy.actionPinShortcut,
    mark: copy.actionPinMark,
  },
]

const connectionChoices: readonly ConnectionChoice[] = [
  {
    connectionKey: 'mail',
    connectionName: copy.connectionMail,
    detail: copy.connectionMailDetail,
    statusLabel: copy.connectionMailStatus,
    mark: copy.connectionMailMark,
  },
  {
    connectionKey: 'board',
    connectionName: copy.connectionBoard,
    detail: copy.connectionBoardDetail,
    statusLabel: copy.connectionBoardStatus,
    mark: copy.connectionBoardMark,
  },
  {
    connectionKey: 'desk',
    connectionName: copy.connectionDesk,
    detail: copy.connectionDeskDetail,
    statusLabel: copy.connectionDeskStatus,
    mark: copy.connectionDeskMark,
  },
]

function showCommandPart(part: CommandPart) {
  return (
    <CommandItem
      key={part.commandKey}
      value={part.commandName}
      onPress={part.onPick}
    >
      <Text style={looks.commandName}>{part.commandName}</Text>
      <CommandShortcut>{part.shortcut}</CommandShortcut>
    </CommandItem>
  )
}

function PickedCommand({ pickedName }: PickedCommandProps) {
  const isNothingPicked = pickedName == null

  if (isNothingPicked) {
    return null
  }

  return <Text style={looks.picked}>{pickedName}</Text>
}

function MenuFooter({ footer }: MenuFooterProps) {
  const isFooterMissing = footer == null

  if (isFooterMissing) {
    return null
  }

  return <Text style={looks.footer}>{footer}</Text>
}

function CommandMenuShell({
  children,
  emptyLabel = copy.emptyLabel,
  footer = null,
  startingQuery = '',
}: CommandMenuShellProps) {
  return (
    <Command entrance="none" defaultQuery={startingQuery} style={looks.menu}>
      <CommandInput />

      <CommandList>
        <CommandEmpty>{emptyLabel}</CommandEmpty>
        {children}
      </CommandList>

      <MenuFooter footer={footer} />
    </Command>
  )
}

function CommandGroupBlock({ children, heading }: CommandGroupBlockProps) {
  return (
    <CommandGroup>
      <Text style={looks.groupLabel}>{heading}</Text>
      {children}
    </CommandGroup>
  )
}

function DetailPane({ detail, title }: DetailPaneProps) {
  return (
    <View style={looks.detailPane}>
      <Text style={looks.commandName}>{title}</Text>
      <Text style={looks.detail}>{detail}</Text>
    </View>
  )
}

function MenuWithDetail({ children, detail, title }: MenuWithDetailProps) {
  return (
    <View style={looks.menuWithDetail}>
      <View style={looks.menuSide}>{children}</View>
      <DetailPane detail={detail} title={title} />
    </View>
  )
}

function showPerson(person: PersonChoice) {
  return (
    <CommandItem key={person.personKey} value={person.personName}>
      <View style={looks.mark}>
        <Text style={looks.markLetters}>{person.mark}</Text>
      </View>
      <Text style={looks.commandName}>{person.personName}</Text>
    </CommandItem>
  )
}

function showStackedPerson(person: PersonChoice) {
  return (
    <CommandItem key={person.personKey} value={person.personName}>
      <View style={looks.markLarge}>
        <Text style={looks.markLetters}>{person.mark}</Text>
      </View>

      <View style={looks.twoLines}>
        <Text style={looks.commandName}>{person.personName}</Text>
        <Text style={looks.detail}>{person.role}</Text>
      </View>
    </CommandItem>
  )
}

function showAction(action: ActionChoice) {
  return (
    <CommandItem key={action.actionKey} value={action.actionName}>
      <View style={looks.mark}>
        <Text style={looks.markLetters}>{action.mark}</Text>
      </View>
      <Text style={looks.commandName}>{action.actionName}</Text>
      <CommandShortcut>{action.shortcut}</CommandShortcut>
    </CommandItem>
  )
}

function showStackedAction(action: ActionChoice) {
  return (
    <CommandItem key={action.actionKey} value={action.actionName}>
      <View style={looks.markLarge}>
        <Text style={looks.markLetters}>{action.mark}</Text>
      </View>

      <View style={looks.twoLines}>
        <Text style={looks.commandName}>{action.actionName}</Text>
        <Text style={looks.detail}>{action.detail}</Text>
      </View>

      <CommandShortcut>{action.shortcut}</CommandShortcut>
    </CommandItem>
  )
}

function showConnection(connection: ConnectionChoice) {
  return (
    <CommandItem
      key={connection.connectionKey}
      value={connection.connectionName}
    >
      <View style={looks.mark}>
        <Text style={looks.markLetters}>{connection.mark}</Text>
      </View>
      <Text style={looks.commandName}>{connection.connectionName}</Text>
      <Text style={looks.statusLabel}>{connection.statusLabel}</Text>
    </CommandItem>
  )
}

function showStackedConnection(connection: ConnectionChoice) {
  return (
    <CommandItem
      key={connection.connectionKey}
      value={connection.connectionName}
    >
      <View style={looks.markLarge}>
        <Text style={looks.markLetters}>{connection.mark}</Text>
      </View>

      <View style={looks.twoLines}>
        <Text style={looks.commandName}>{connection.connectionName}</Text>
        <Text style={looks.detail}>{connection.detail}</Text>
      </View>

      <Text style={looks.statusLabel}>{connection.statusLabel}</Text>
    </CommandItem>
  )
}

export function CommandPalette(): ReactElement {
  const [isOpen, setIsOpen] = useState(false)
  const [pickedName, setPickedName] = useState<string | null>(null)

  function openPalette() {
    setIsOpen(true)
  }

  function notePaletteOpen(nextOpen: boolean) {
    setIsOpen(nextOpen)
  }

  function pickCalendar() {
    setPickedName(copy.calendar)
    setIsOpen(false)
  }

  function pickSearch() {
    setPickedName(copy.search)
    setIsOpen(false)
  }

  function pickCalculator() {
    setPickedName(copy.calculator)
    setIsOpen(false)
  }

  const suggestionParts: readonly CommandPart[] = [
    {
      commandKey: 'calendar',
      commandName: copy.calendar,
      onPick: pickCalendar,
      shortcut: copy.calendarShortcut,
    },
    {
      commandKey: 'search',
      commandName: copy.search,
      onPick: pickSearch,
      shortcut: copy.searchShortcut,
    },
  ]

  const toolParts: readonly CommandPart[] = [
    {
      commandKey: 'calculator',
      commandName: copy.calculator,
      onPick: pickCalculator,
      shortcut: copy.calculatorShortcut,
    },
  ]

  return (
    <View style={looks.page}>
      <Pressable
        accessibilityRole="button"
        style={looks.openButton}
        onPress={openPalette}
      >
        <Text style={looks.openLabel}>{copy.openLabel}</Text>
      </Pressable>

      <CommandDialog
        description={copy.dialogDescription}
        open={isOpen}
        title={copy.dialogTitle}
        onOpenChange={notePaletteOpen}
      >
        <CommandInput />

        <CommandList>
          <CommandEmpty>{copy.emptyLabel}</CommandEmpty>

          <CommandGroup>
            <Text style={looks.groupLabel}>{copy.suggestionsLabel}</Text>
            {suggestionParts.map(showCommandPart)}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup>
            <Text style={looks.groupLabel}>{copy.toolsLabel}</Text>
            {toolParts.map(showCommandPart)}
          </CommandGroup>
        </CommandList>
      </CommandDialog>

      <PickedCommand pickedName={pickedName} />
    </View>
  )
}

export function CommandGroups(): ReactElement {
  const [isOpen, setIsOpen] = useState(false)
  const [chosenLine, setChosenLine] = useState<string | null>(null)

  function openGroupsMenu() {
    setIsOpen(true)
  }

  function noteGroupsOpen(nextOpen: boolean) {
    setIsOpen(nextOpen)
  }

  function pickPlace() {
    setChosenLine(null)
    setIsOpen(false)
  }

  function pickRename() {
    setChosenLine(copy.groupsRenameChosen)
    setIsOpen(false)
  }

  function pickDuplicate() {
    setChosenLine(copy.groupsDuplicateChosen)
    setIsOpen(false)
  }

  return (
    <View style={looks.page}>
      <Pressable
        accessibilityRole="button"
        style={looks.openButton}
        onPress={openGroupsMenu}
      >
        <Text style={looks.openLabel}>{copy.groupsOpenLabel}</Text>
      </Pressable>

      <CommandDialog
        description={copy.groupsDialogDescription}
        open={isOpen}
        title={copy.groupsDialogTitle}
        onOpenChange={noteGroupsOpen}
      >
        <CommandInput />

        <CommandList>
          <CommandEmpty>{copy.emptyLabel}</CommandEmpty>

          <CommandGroup>
            <Text style={looks.groupLabel}>{copy.groupsFirstHeading}</Text>

            <CommandItem value={copy.groupsInbox} onPress={pickPlace}>
              <Text style={looks.commandName}>{copy.groupsInbox}</Text>
            </CommandItem>

            <CommandItem value={copy.groupsDrafts} onPress={pickPlace}>
              <Text style={looks.commandName}>{copy.groupsDrafts}</Text>
            </CommandItem>
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup>
            <Text style={looks.groupLabel}>{copy.groupsSecondHeading}</Text>

            <CommandItem value={copy.groupsRename} onPress={pickRename}>
              <Text style={looks.commandName}>{copy.groupsRename}</Text>
              <CommandShortcut>{copy.groupsRenameShortcut}</CommandShortcut>
            </CommandItem>

            <CommandItem value={copy.groupsDuplicate} onPress={pickDuplicate}>
              <Text style={looks.commandName}>{copy.groupsDuplicate}</Text>
              <CommandShortcut>{copy.groupsDuplicateShortcut}</CommandShortcut>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>

      <PickedCommand pickedName={chosenLine} />
    </View>
  )
}

export function UsersCommand(): ReactElement {
  return (
    <CommandMenuShell>
      <CommandGroupBlock heading={copy.usersRecentHeading}>
        {recentPeople.map(showPerson)}
      </CommandGroupBlock>

      <CommandSeparator />

      <CommandGroupBlock heading={copy.usersTeamHeading}>
        {teamPeople.map(showPerson)}
      </CommandGroupBlock>
    </CommandMenuShell>
  )
}

export function UsersStackedCommand(): ReactElement {
  return (
    <CommandMenuShell>
      <CommandGroupBlock heading={copy.usersRecentHeading}>
        {recentPeople.map(showStackedPerson)}
      </CommandGroupBlock>

      <CommandSeparator />

      <CommandGroupBlock heading={copy.usersTeamHeading}>
        {teamPeople.map(showStackedPerson)}
      </CommandGroupBlock>
    </CommandMenuShell>
  )
}

export function ActionsCommand(): ReactElement {
  return (
    <CommandMenuShell>
      <CommandGroupBlock heading={copy.actionsHeading}>
        {actionChoices.map(showAction)}
      </CommandGroupBlock>
    </CommandMenuShell>
  )
}

export function ActionsStackedCommand(): ReactElement {
  return (
    <CommandMenuShell>
      <CommandGroupBlock heading={copy.actionsHeading}>
        {actionChoices.map(showStackedAction)}
      </CommandGroupBlock>
    </CommandMenuShell>
  )
}

export function EmptyCommand(): ReactElement {
  return (
    <CommandMenuShell
      emptyLabel={copy.emptyTitle}
      startingQuery={copy.emptyQuery}
    >
      <CommandItem value={copy.actionNewPage}>
        <Text style={looks.commandName}>{copy.actionNewPage}</Text>
      </CommandItem>

      <CommandItem value={copy.actionInvite}>
        <Text style={looks.commandName}>{copy.actionInvite}</Text>
      </CommandItem>
    </CommandMenuShell>
  )
}

export function UsersMenuCommand(): ReactElement {
  return (
    <MenuWithDetail detail={copy.userAdaRole} title={copy.userAda}>
      <CommandMenuShell footer={copy.menuFooter}>
        <CommandGroupBlock heading={copy.usersMenuHeading}>
          {everyPerson.map(showPerson)}
        </CommandGroupBlock>
      </CommandMenuShell>
    </MenuWithDetail>
  )
}

export function UsersMenuStackedCommand(): ReactElement {
  return (
    <MenuWithDetail detail={copy.userAdaRole} title={copy.userAda}>
      <CommandMenuShell footer={copy.menuFooter}>
        <CommandGroupBlock heading={copy.usersMenuHeading}>
          {everyPerson.map(showStackedPerson)}
        </CommandGroupBlock>
      </CommandMenuShell>
    </MenuWithDetail>
  )
}

export function IntegrationsMenuCommand(): ReactElement {
  return (
    <MenuWithDetail
      detail={copy.connectionMailDetail}
      title={copy.connectionMail}
    >
      <CommandMenuShell footer={copy.menuFooter}>
        <CommandGroupBlock heading={copy.connectionsHeading}>
          {connectionChoices.map(showConnection)}
        </CommandGroupBlock>
      </CommandMenuShell>
    </MenuWithDetail>
  )
}

export function IntegrationsMenuStackedCommand(): ReactElement {
  return (
    <MenuWithDetail
      detail={copy.connectionMailDetail}
      title={copy.connectionMail}
    >
      <CommandMenuShell footer={copy.menuFooter}>
        <CommandGroupBlock heading={copy.connectionsHeading}>
          {connectionChoices.map(showStackedConnection)}
        </CommandGroupBlock>
      </CommandMenuShell>
    </MenuWithDetail>
  )
}

const commandLayouts: readonly CommandLayout[] = [
  {
    api: copy.usersApi,
    caption: copy.usersCaption,
    layoutKey: 'users',
    Menu: UsersCommand,
  },
  {
    api: copy.usersStackedApi,
    caption: copy.usersStackedCaption,
    layoutKey: 'users-stacked',
    Menu: UsersStackedCommand,
  },
  {
    api: copy.actionsApi,
    caption: copy.actionsCaption,
    layoutKey: 'actions',
    Menu: ActionsCommand,
  },
  {
    api: copy.actionsStackedApi,
    caption: copy.actionsStackedCaption,
    layoutKey: 'actions-stacked',
    Menu: ActionsStackedCommand,
  },
  {
    api: copy.emptyApi,
    caption: copy.emptyCaption,
    layoutKey: 'empty',
    Menu: EmptyCommand,
  },
  {
    api: copy.usersMenuApi,
    caption: copy.usersMenuCaption,
    layoutKey: 'users-menu',
    Menu: UsersMenuCommand,
  },
  {
    api: copy.usersMenuStackedApi,
    caption: copy.usersMenuStackedCaption,
    layoutKey: 'users-menu-stacked',
    Menu: UsersMenuStackedCommand,
  },
  {
    api: copy.integrationsApi,
    caption: copy.integrationsCaption,
    layoutKey: 'integrations',
    Menu: IntegrationsMenuCommand,
  },
  {
    api: copy.integrationsStackedApi,
    caption: copy.integrationsStackedCaption,
    layoutKey: 'integrations-stacked',
    Menu: IntegrationsMenuStackedCommand,
  },
  {
    api: copy.paletteApi,
    caption: copy.paletteCaption,
    layoutKey: 'palette',
    Menu: CommandPalette,
  },
  {
    api: copy.groupsApi,
    caption: copy.groupsCaption,
    layoutKey: 'groups',
    Menu: CommandGroups,
  },
]

function showCommandLayout(layout: CommandLayout) {
  const Menu = layout.Menu

  return (
    <SampleCase
      key={layout.layoutKey}
      api={layout.api}
      name={layout.caption}
      span="full"
    >
      <Menu />
    </SampleCase>
  )
}

export function CommandPreview(): ReactElement {
  return (
    <SampleBoard>
      <SampleGroup note={copy.layoutsNote} title={copy.layoutsTitle}>
        {commandLayouts.map(showCommandLayout)}
      </SampleGroup>
    </SampleBoard>
  )
}

const hairlineWidth = 1

const looks = StyleSheet.create({
  page: {
    alignItems: 'flex-start',
    gap: design.dialogGap,
  },
  menu: {
    width: '100%',
    maxWidth: design.dialogMaxWidth,
  },
  menuWithDetail: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'stretch',
    width: '100%',
    maxWidth: design.dialogMaxWidth,
    gap: design.dialogGap,
  },
  // On a phone the details go below the menu.
  menuSide: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 240,
  },
  detailPane: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 120,
    justifyContent: 'center',
    gap: design.captionGap,
    padding: design.dialogGap,
    borderWidth: hairlineWidth,
    borderColor: design.border,
    borderRadius: design.radiusMedium,
    backgroundColor: design.card,
  },
  openButton: {
    alignSelf: 'flex-start',
    justifyContent: 'center',
    minHeight: design.controlHeight,
    paddingHorizontal: design.buttonPaddingSmall,
    borderWidth: hairlineWidth,
    borderColor: design.border,
    borderRadius: design.radiusMedium,
    backgroundColor: design.background,
  },
  openLabel: {
    color: design.foreground,
    fontSize: design.labelSize,
    fontWeight: '500',
  },
  picked: {
    color: design.foreground,
    fontSize: design.bodySize,
  },
  groupLabel: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
    fontWeight: '500',
  },
  commandName: {
    flexShrink: 1,
    color: design.foreground,
    fontSize: design.labelSize,
  },
  detail: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
  mark: {
    width: design.controlHeightSmall,
    height: design.controlHeightSmall,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: design.controlHeightSmall,
    backgroundColor: design.secondary,
  },
  markLarge: {
    width: design.controlHeightLarge,
    height: design.controlHeightLarge,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: design.controlHeightLarge,
    backgroundColor: design.secondary,
  },
  markLetters: {
    color: design.foreground,
    fontSize: design.labelSize,
    fontWeight: '500',
  },
  twoLines: {
    flexGrow: 1,
    flexShrink: 1,
    gap: design.captionGap,
  },
  statusLabel: {
    marginStart: 'auto',
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
  footer: {
    paddingHorizontal: design.fieldPaddingHorizontal,
    paddingVertical: design.actionGap,
    borderTopWidth: hairlineWidth,
    borderTopColor: design.border,
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
})
