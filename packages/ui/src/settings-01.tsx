import { type ReactElement, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import { Button } from './button'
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
import { Switch } from './switch'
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

export type SettingsPage =
  | 'profile'
  | 'profileTwo'
  | 'profileThree'
  | 'company'
  | 'password'
  | 'appearance'
  | 'team'
  | 'teamTwo'
  | 'teamThree'
  | 'members'
  | 'billing'
  | 'billingTwo'
  | 'billingThree'
  | 'billingFour'
  | 'billingFive'
  | 'billingSix'
  | 'notifications'
  | 'notificationsTwo'
  | 'notificationsThree'
  | 'integrations'
  | 'integrationsTwo'

type ProfileLayout = 'stacked' | 'beside'

type TeamLayout = 'nameEmail' | 'nameRole' | 'card'

type PlanLayout =
  | 'nameOverPrice'
  | 'priceOverName'
  | 'card'
  | 'beside'
  | 'withRenew'
  | 'pricePlate'

type NoticeLayout = 'switchEnd' | 'withLead' | 'switchStart'

type ConnectionLayout = 'statusEnd' | 'withLead'

interface SidebarLink {
  id: string
  label: string
}

interface ProfileWords {
  heading: string
  lead: string
  nameLabel: string
  namePlaceholder: string
  startingName: string
  emailLabel: string
  emailPlaceholder: string
  startingEmail: string
  nameHint: string | null
  emailHint: string | null
}

interface CompanyWords {
  heading: string
  lead: string
  nameLabel: string
  namePlaceholder: string
  startingName: string
}

interface PasswordWords {
  heading: string
  lead: string
  newLabel: string
  newPlaceholder: string
  againLabel: string
  againPlaceholder: string
  save: string
  savedNote: string
}

interface DeskChoice {
  id: string
  label: string
  lead: string
}

interface AppearanceWords {
  heading: string
  lead: string
  choices: readonly DeskChoice[]
}

interface DeskPerson {
  id: string
  name: string
  email: string
  role: string
}

interface PlanWords {
  heading: string
  lead: string
  planName: string
  price: string
  renews?: string
}

interface NoticeWords {
  id: string
  label: string
  lead: string
  startsOn: boolean
}

interface NoticeBoardWords {
  heading: string
  lead: string
  notices: readonly NoticeWords[]
}

interface ConnectionWords {
  id: string
  name: string
  lead: string
  status: string
}

interface ConnectionBoardWords {
  heading: string
  lead: string
  connections: readonly ConnectionWords[]
}

interface SettingsCopy {
  sidebarTitle: string
  sidebarLinks: readonly SidebarLink[]
  profile: ProfileWords
  profileTwo: ProfileWords
  profileThree: ProfileWords
  company: CompanyWords
  password: PasswordWords
  appearance: AppearanceWords
  teamHeading: string
  teamLead: string
  teamTwoHeading: string
  teamTwoLead: string
  teamThreeHeading: string
  teamThreeLead: string
  people: readonly DeskPerson[]
  membersHeading: string
  membersLead: string
  memberHeadings: readonly string[]
  billing: PlanWords
  billingTwo: PlanWords
  billingThree: PlanWords
  billingFour: PlanWords
  billingFive: PlanWords
  billingSix: PlanWords
  notifications: NoticeBoardWords
  notificationsTwo: NoticeBoardWords
  notificationsThree: NoticeBoardWords
  integrations: ConnectionBoardWords
  integrationsTwo: ConnectionBoardWords
}

interface SettingsScreenProps {
  copy: SettingsCopy
  page: SettingsPage
  entrance?: EntrancePreset
}

interface PageIntroProps {
  heading: string
  lead: string
}

interface HintLineProps {
  hint: string | null
}

interface ConfirmationLineProps {
  line: string | null
}

interface ProfileFieldsProps {
  layout: ProfileLayout
  profile: ProfileWords
}

interface CompanyFieldProps {
  company: CompanyWords
}

interface PasswordFieldsProps {
  password: PasswordWords
}

interface DeskChoiceButtonProps {
  choice: DeskChoice
  chosenId: string | null
  onChoose(choiceId: string): void
}

interface AppearanceBoardProps {
  appearance: AppearanceWords
}

interface TeamListProps {
  heading: string
  lead: string
  layout: TeamLayout
  people: readonly DeskPerson[]
}

interface MemberTableProps {
  heading: string
  headings: readonly string[]
  lead: string
  people: readonly DeskPerson[]
}

interface PlanBlockProps {
  layout: PlanLayout
  plan: PlanWords
}

interface NoticeLineProps {
  layout: NoticeLayout
  notice: NoticeWords
}

interface NoticeBoardProps {
  heading: string
  lead: string
  layout: NoticeLayout
  notices: readonly NoticeWords[]
}

interface ConnectionLineProps {
  connection: ConnectionWords
  layout: ConnectionLayout
}

interface ConnectionBoardProps {
  board: ConnectionBoardWords
  layout: ConnectionLayout
}

function showHeading(heading: string) {
  return <TableHead key={heading}>{heading}</TableHead>
}

function showMemberLine(person: DeskPerson) {
  return (
    <TableRow key={person.id}>
      <TableCell>{person.name}</TableCell>
      <TableCell>{person.email}</TableCell>
      <TableCell>{person.role}</TableCell>
    </TableRow>
  )
}

function PageIntro({ heading, lead }: PageIntroProps) {
  return (
    <View style={looks.intro}>
      <Text accessibilityRole="header" style={looks.title}>
        {heading}
      </Text>

      <Text style={looks.muted}>{lead}</Text>
    </View>
  )
}

function HintLine({ hint }: HintLineProps) {
  const isHintMissing = hint == null

  if (isHintMissing) {
    return null
  }

  return <Text style={looks.muted}>{hint}</Text>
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

function ProfileFields({ layout, profile }: ProfileFieldsProps) {
  const [typedName, setTypedName] = useState(profile.startingName)
  const [typedEmail, setTypedEmail] = useState(profile.startingEmail)

  function handleNameType(nextTypedText: string) {
    setTypedName(nextTypedText)
  }

  function handleEmailType(nextTypedText: string) {
    setTypedEmail(nextTypedText)
  }

  const isBeside = layout == 'beside'

  if (isBeside) {
    return (
      <View style={looks.stack}>
        <PageIntro heading={profile.heading} lead={profile.lead} />

        <View style={looks.fieldRow}>
          <View style={looks.fieldShare}>
            <TextField
              label={profile.nameLabel}
              placeholder={profile.namePlaceholder}
              typedText={typedName}
              onType={handleNameType}
            />
          </View>

          <View style={looks.fieldShare}>
            <TextField
              fieldKind="email"
              label={profile.emailLabel}
              placeholder={profile.emailPlaceholder}
              typedText={typedEmail}
              onType={handleEmailType}
            />
          </View>
        </View>
      </View>
    )
  }

  return (
    <View style={looks.stack}>
      <PageIntro heading={profile.heading} lead={profile.lead} />

      <TextField
        label={profile.nameLabel}
        placeholder={profile.namePlaceholder}
        typedText={typedName}
        onType={handleNameType}
      />

      <HintLine hint={profile.nameHint} />

      <TextField
        fieldKind="email"
        label={profile.emailLabel}
        placeholder={profile.emailPlaceholder}
        typedText={typedEmail}
        onType={handleEmailType}
      />

      <HintLine hint={profile.emailHint} />
    </View>
  )
}

function CompanyField({ company }: CompanyFieldProps) {
  const [typedName, setTypedName] = useState(company.startingName)

  function handleNameType(nextTypedText: string) {
    setTypedName(nextTypedText)
  }

  return (
    <View style={looks.stack}>
      <PageIntro heading={company.heading} lead={company.lead} />

      <TextField
        label={company.nameLabel}
        placeholder={company.namePlaceholder}
        typedText={typedName}
        onType={handleNameType}
      />
    </View>
  )
}

function PasswordFields({ password }: PasswordFieldsProps) {
  const [typedPassword, setTypedPassword] = useState('')
  const [typedAgain, setTypedAgain] = useState('')
  const [savedLine, setSavedLine] = useState<string | null>(null)

  function handlePasswordType(nextTypedText: string) {
    setTypedPassword(nextTypedText)
  }

  function handleAgainType(nextTypedText: string) {
    setTypedAgain(nextTypedText)
  }

  function handleSavePress() {
    setSavedLine(password.savedNote)
  }

  return (
    <View style={looks.stack}>
      <PageIntro heading={password.heading} lead={password.lead} />

      <TextField
        fieldKind="password"
        label={password.newLabel}
        placeholder={password.newPlaceholder}
        typedText={typedPassword}
        onType={handlePasswordType}
      />

      <TextField
        fieldKind="password"
        label={password.againLabel}
        placeholder={password.againPlaceholder}
        typedText={typedAgain}
        onType={handleAgainType}
      />

      <Button label={password.save} onPress={handleSavePress} />

      <ConfirmationLine line={savedLine} />
    </View>
  )
}

function DeskChoiceButton({
  choice,
  chosenId,
  onChoose,
}: DeskChoiceButtonProps) {
  const isChosen = choice.id == chosenId

  function handleChoicePress() {
    onChoose(choice.id)
  }

  const choiceLook = pickChoiceLook(isChosen)

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: isChosen }}
      style={choiceLook}
      onPress={handleChoicePress}
    >
      <Text style={looks.plainLine}>{choice.label}</Text>
      <Text style={looks.muted}>{choice.lead}</Text>
    </Pressable>
  )
}

function AppearanceBoard({ appearance }: AppearanceBoardProps) {
  const firstChoiceId = readFirstChoiceId(appearance.choices)
  const [chosenId, setChosenId] = useState(firstChoiceId)

  function chooseDeskLook(choiceId: string) {
    setChosenId(choiceId)
  }

  function showChoice(choice: DeskChoice) {
    return (
      <DeskChoiceButton
        key={choice.id}
        choice={choice}
        chosenId={chosenId}
        onChoose={chooseDeskLook}
      />
    )
  }

  return (
    <View style={looks.stack}>
      <PageIntro heading={appearance.heading} lead={appearance.lead} />

      <View style={looks.choiceColumn}>
        {appearance.choices.map(showChoice)}
      </View>
    </View>
  )
}

function TeamList({ heading, lead, layout, people }: TeamListProps) {
  function showPerson(person: DeskPerson) {
    const isCard = layout == 'card'

    if (isCard) {
      return (
        <View key={person.id} style={looks.framed}>
          <Text style={looks.plainLine}>{person.name}</Text>
          <Text style={looks.muted}>{person.email}</Text>

          <View style={looks.rolePlate}>
            <Text style={looks.plainLine}>{person.role}</Text>
          </View>
        </View>
      )
    }

    const isRoleBeside = layout == 'nameRole'

    if (isRoleBeside) {
      return (
        <View key={person.id} style={looks.splitLine}>
          <Text style={looks.plainLine}>{person.name}</Text>
          <Text style={looks.muted}>{person.role}</Text>
        </View>
      )
    }

    return (
      <View key={person.id} style={looks.personStack}>
        <Text style={looks.plainLine}>{person.name}</Text>
        <Text style={looks.muted}>{person.email}</Text>
      </View>
    )
  }

  return (
    <View style={looks.stack}>
      <PageIntro heading={heading} lead={lead} />

      {people.map(showPerson)}
    </View>
  )
}

function MemberTable({ heading, headings, lead, people }: MemberTableProps) {
  return (
    <View style={looks.stack}>
      <PageIntro heading={heading} lead={lead} />

      <Table>
        <TableHeader>
          <TableRow>{headings.map(showHeading)}</TableRow>
        </TableHeader>

        <TableBody>{people.map(showMemberLine)}</TableBody>
      </Table>
    </View>
  )
}

function PlanBlock({ layout, plan }: PlanBlockProps) {
  const renews = plan.renews ?? null

  const isPriceFirst = layout == 'priceOverName'

  if (isPriceFirst) {
    return (
      <View style={looks.stack}>
        <PageIntro heading={plan.heading} lead={plan.lead} />
        <Text style={looks.priceLine}>{plan.price}</Text>
        <Text style={looks.plainLine}>{plan.planName}</Text>
      </View>
    )
  }

  const isCard = layout == 'card'

  if (isCard) {
    return (
      <View style={looks.stack}>
        <PageIntro heading={plan.heading} lead={plan.lead} />

        <View style={looks.framed}>
          <Text style={looks.plainLine}>{plan.planName}</Text>
          <Text style={looks.priceLine}>{plan.price}</Text>
        </View>
      </View>
    )
  }

  const isBeside = layout == 'beside'

  if (isBeside) {
    return (
      <View style={looks.stack}>
        <PageIntro heading={plan.heading} lead={plan.lead} />

        <View style={looks.splitLine}>
          <Text style={looks.plainLine}>{plan.planName}</Text>
          <Text style={looks.priceLine}>{plan.price}</Text>
        </View>
      </View>
    )
  }

  const isRenew = layout == 'withRenew'

  if (isRenew) {
    return (
      <View style={looks.stack}>
        <PageIntro heading={plan.heading} lead={plan.lead} />
        <Text style={looks.plainLine}>{plan.planName}</Text>
        <Text style={looks.priceLine}>{plan.price}</Text>
        <HintLine hint={renews} />
      </View>
    )
  }

  const isPlate = layout == 'pricePlate'

  if (isPlate) {
    return (
      <View style={looks.stack}>
        <PageIntro heading={plan.heading} lead={plan.lead} />

        <View style={looks.splitLine}>
          <Text style={looks.plainLine}>{plan.planName}</Text>

          <View style={looks.pricePlate}>
            <Text style={looks.priceLine}>{plan.price}</Text>
          </View>
        </View>
      </View>
    )
  }

  return (
    <View style={looks.stack}>
      <PageIntro heading={plan.heading} lead={plan.lead} />
      <Text style={looks.plainLine}>{plan.planName}</Text>
      <Text style={looks.priceLine}>{plan.price}</Text>
    </View>
  )
}

function NoticeLine({ layout, notice }: NoticeLineProps) {
  const [isOn, setIsOn] = useState(notice.startsOn)

  function handleNoticeToggle(nextIsOn: boolean) {
    setIsOn(nextIsOn)
  }

  const isSwitchStart = layout == 'switchStart'

  if (isSwitchStart) {
    return (
      <View style={looks.splitLine}>
        <Switch isOn={isOn} onToggle={handleNoticeToggle} />
        <Text style={looks.plainLine}>{notice.label}</Text>
      </View>
    )
  }

  const isWithLead = layout == 'withLead'

  if (isWithLead) {
    return (
      <View style={looks.splitLine}>
        <View style={looks.splitCopy}>
          <Text style={looks.plainLine}>{notice.label}</Text>
          <Text style={looks.muted}>{notice.lead}</Text>
        </View>

        <Switch isOn={isOn} onToggle={handleNoticeToggle} />
      </View>
    )
  }

  return (
    <View style={looks.splitLine}>
      <Text style={looks.plainLine}>{notice.label}</Text>
      <Switch isOn={isOn} onToggle={handleNoticeToggle} />
    </View>
  )
}

function NoticeBoard({ heading, lead, layout, notices }: NoticeBoardProps) {
  function showNotice(notice: NoticeWords) {
    return <NoticeLine key={notice.id} layout={layout} notice={notice} />
  }

  return (
    <View style={looks.stack}>
      <PageIntro heading={heading} lead={lead} />

      {notices.map(showNotice)}
    </View>
  )
}

function ConnectionLine({ connection, layout }: ConnectionLineProps) {
  const isWithLead = layout == 'withLead'

  if (isWithLead) {
    return (
      <View style={looks.splitLine}>
        <View style={looks.splitCopy}>
          <Text style={looks.plainLine}>{connection.name}</Text>
          <Text style={looks.muted}>{connection.lead}</Text>
        </View>

        <Text style={looks.plainLine}>{connection.status}</Text>
      </View>
    )
  }

  return (
    <View style={looks.splitLine}>
      <Text style={looks.plainLine}>{connection.name}</Text>
      <Text style={looks.muted}>{connection.status}</Text>
    </View>
  )
}

function ConnectionBoard({ board, layout }: ConnectionBoardProps) {
  function showConnection(connection: ConnectionWords) {
    return (
      <ConnectionLine
        key={connection.id}
        connection={connection}
        layout={layout}
      />
    )
  }

  return (
    <View style={looks.stack}>
      <PageIntro heading={board.heading} lead={board.lead} />

      {board.connections.map(showConnection)}
    </View>
  )
}

function SettingsMain({ copy, page }: SettingsScreenProps): ReactElement {
  switch (page) {
    case 'profile':
      return <ProfileFields layout="stacked" profile={copy.profile} />

    case 'profileTwo':
      return <ProfileFields layout="beside" profile={copy.profileTwo} />

    case 'profileThree':
      return <ProfileFields layout="stacked" profile={copy.profileThree} />

    case 'company':
      return <CompanyField company={copy.company} />

    case 'password':
      return <PasswordFields password={copy.password} />

    case 'appearance':
      return <AppearanceBoard appearance={copy.appearance} />

    case 'team':
      return (
        <TeamList
          heading={copy.teamHeading}
          layout="nameEmail"
          lead={copy.teamLead}
          people={copy.people}
        />
      )

    case 'teamTwo':
      return (
        <TeamList
          heading={copy.teamTwoHeading}
          layout="nameRole"
          lead={copy.teamTwoLead}
          people={copy.people}
        />
      )

    case 'teamThree':
      return (
        <TeamList
          heading={copy.teamThreeHeading}
          layout="card"
          lead={copy.teamThreeLead}
          people={copy.people}
        />
      )

    case 'members':
      return (
        <MemberTable
          heading={copy.membersHeading}
          headings={copy.memberHeadings}
          lead={copy.membersLead}
          people={copy.people}
        />
      )

    case 'billing':
      return <PlanBlock layout="nameOverPrice" plan={copy.billing} />

    case 'billingTwo':
      return <PlanBlock layout="priceOverName" plan={copy.billingTwo} />

    case 'billingThree':
      return <PlanBlock layout="card" plan={copy.billingThree} />

    case 'billingFour':
      return <PlanBlock layout="beside" plan={copy.billingFour} />

    case 'billingFive':
      return <PlanBlock layout="withRenew" plan={copy.billingFive} />

    case 'billingSix':
      return <PlanBlock layout="pricePlate" plan={copy.billingSix} />

    case 'notifications':
      return (
        <NoticeBoard
          heading={copy.notifications.heading}
          layout="switchEnd"
          lead={copy.notifications.lead}
          notices={copy.notifications.notices}
        />
      )

    case 'notificationsTwo':
      return (
        <NoticeBoard
          heading={copy.notificationsTwo.heading}
          layout="withLead"
          lead={copy.notificationsTwo.lead}
          notices={copy.notificationsTwo.notices}
        />
      )

    case 'notificationsThree':
      return (
        <NoticeBoard
          heading={copy.notificationsThree.heading}
          layout="switchStart"
          lead={copy.notificationsThree.lead}
          notices={copy.notificationsThree.notices}
        />
      )

    case 'integrations':
      return <ConnectionBoard board={copy.integrations} layout="statusEnd" />

    case 'integrationsTwo':
      return <ConnectionBoard board={copy.integrationsTwo} layout="withLead" />
  }
}

export function SettingsScreen({
  copy,
  page,
  entrance = 'rise',
}: SettingsScreenProps): ReactElement {
  const currentLinkId = readCurrentLinkId(page)

  function showSidebarLink(link: SidebarLink) {
    const isCurrent = link.id == currentLinkId

    return (
      <SidebarMenuItem key={link.id}>
        <SidebarMenuButton isActive={isCurrent}>{link.label}</SidebarMenuButton>
      </SidebarMenuItem>
    )
  }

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

          <View style={looks.main}>
            <SettingsMain copy={copy} page={page} />
          </View>
        </SidebarInset>
      </SidebarProvider>
    </Entrance>
  )
}

const screenMinHeight = 560
const formMaxWidth = 640
const fillShare = 1
const hairlineWidth = 1

const looks = StyleSheet.create({
  screen: {
    alignSelf: 'stretch',
    width: '100%',
    minHeight: screenMinHeight,
  },
  inset: {
    flex: fillShare,
    padding: theme.dialogPadding,
    gap: theme.dialogGap,
  },
  main: {
    width: '100%',
    maxWidth: formMaxWidth,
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
  intro: {
    width: '100%',
    gap: theme.captionGap,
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
  muted: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  priceLine: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '500',
  },
  confirmation: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
  fieldRow: {
    flexDirection: 'row',
    gap: theme.dialogGap,
    width: '100%',
  },
  fieldShare: {
    flex: fillShare,
  },
  choiceColumn: {
    width: '100%',
    gap: theme.dialogGap,
  },
  framed: {
    gap: theme.captionGap,
    padding: theme.dialogGap,
    borderWidth: hairlineWidth,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.background,
  },
  choiceChosen: {
    borderColor: theme.foreground,
    backgroundColor: theme.secondary,
  },
  splitLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.dialogGap,
    width: '100%',
    paddingVertical: theme.actionGap,
  },
  splitCopy: {
    flex: fillShare,
    gap: theme.captionGap,
  },
  personStack: {
    width: '100%',
    gap: theme.captionGap,
  },
  rolePlate: {
    alignSelf: 'flex-start',
    paddingHorizontal: theme.actionGap,
    paddingVertical: theme.captionGap,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.secondary,
  },
  pricePlate: {
    paddingHorizontal: theme.dialogGap,
    paddingVertical: theme.actionGap,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.secondary,
  },
})

function readCurrentLinkId(page: SettingsPage): string {
  switch (page) {
    case 'profile':
    case 'profileTwo':
    case 'profileThree':
      return 'profile'

    case 'company':
      return 'company'

    case 'password':
      return 'password'

    case 'appearance':
      return 'appearance'

    case 'team':
    case 'teamTwo':
    case 'teamThree':
      return 'team'

    case 'members':
      return 'members'

    case 'billing':
    case 'billingTwo':
    case 'billingThree':
    case 'billingFour':
    case 'billingFive':
    case 'billingSix':
      return 'billing'

    case 'notifications':
    case 'notificationsTwo':
    case 'notificationsThree':
      return 'notifications'

    case 'integrations':
    case 'integrationsTwo':
      return 'integrations'
  }
}

function readFirstChoiceId(choices: readonly DeskChoice[]): string | null {
  const firstChoice = choices[0]

  const isFirstMissing = firstChoice == null

  if (isFirstMissing) {
    return null
  }

  return firstChoice.id
}

function pickChoiceLook(isChosen: boolean) {
  const isChoiceChosen = isChosen

  if (isChoiceChosen) {
    return [looks.framed, looks.choiceChosen]
  }

  return looks.framed
}
