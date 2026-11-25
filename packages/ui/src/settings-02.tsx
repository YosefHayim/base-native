import { type ReactElement, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import { Button } from './button'
import { Entrance, type EntrancePreset } from './entrance'
import { HeaderNavigation } from './header-navigation'
import { Switch } from './switch'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './table'
import { type FieldKind, TextField } from './text-field'
import { theme } from './theme'

export type SettingsPageKind =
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

interface SettingsLink {
  name: string
  sublinks: readonly string[]
}

interface SettingsMember {
  id: string
  name: string
  role: string
}

interface SettingsNotice {
  id: string
  label: string
  isOn: boolean
}

interface SettingsConnection {
  id: string
  name: string
  status: string
}

interface SettingsScreenProps {
  closeMenuLabel: string
  companyLabel: string
  companyPlaceholder: string
  companyText: string
  connections: readonly SettingsConnection[]
  currentCaption: string
  currentPasswordLabel: string
  currentPasswordPlaceholder: string
  darkChoice: string
  emailLabel: string
  emailPlaceholder: string
  emailText: string
  lightChoice: string
  links: readonly SettingsLink[]
  memberHeading: string
  members: readonly SettingsMember[]
  menuLabel: string
  nameLabel: string
  namePlaceholder: string
  nameText: string
  nextPasswordLabel: string
  nextPasswordPlaceholder: string
  notices: readonly SettingsNotice[]
  page: SettingsPageKind
  pageNote: string
  pageTitle: string
  planName: string
  planPrice: string
  primaryAction: string
  productName: string
  roleHeading: string
  saveLabel: string
  savedLine: string
  secondaryAction: string
  entrance?: EntrancePreset
}

type ProfileArrangement = 'stacked' | 'paired' | 'narrow'

type TeamArrangement = 'lines' | 'cards' | 'split'

type BillingArrangement =
  | 'stacked'
  | 'beside'
  | 'priceLead'
  | 'card'
  | 'band'
  | 'centered'

type NoticeArrangement = 'lines' | 'cards' | 'switchFirst'

type ConnectionArrangement = 'lines' | 'cards'

type AppearanceChoice = 'light' | 'dark'

interface FieldPart {
  fieldKind: FieldKind
  id: string
  label: string
  placeholder: string
  startingText: string
}

interface ProfileFieldsProps {
  arrangement: ProfileArrangement
  settings: SettingsScreenProps
}

interface CompanyFieldProps {
  settings: SettingsScreenProps
}

interface PasswordFieldsProps {
  settings: SettingsScreenProps
}

interface SavedLineProps {
  isSaved: boolean
  savedLine: string
}

interface AppearanceChoicePart {
  choice: AppearanceChoice
  label: string
}

interface AppearanceChoicesProps {
  settings: SettingsScreenProps
}

interface AppearanceChoicePlateProps {
  choice: AppearanceChoice
  isPicked: boolean
  label: string
  onChoose: (choice: AppearanceChoice) => void
}

interface TeamListProps {
  arrangement: TeamArrangement
  members: readonly SettingsMember[]
}

interface BillingPanelProps {
  arrangement: BillingArrangement
  settings: SettingsScreenProps
}

interface NoticeListProps {
  arrangement: NoticeArrangement
  notices: readonly SettingsNotice[]
}

interface NoticeLineProps {
  arrangement: NoticeArrangement
  notice: SettingsNotice
}

interface ConnectionListProps {
  arrangement: ConnectionArrangement
  connections: readonly SettingsConnection[]
}

interface MembersTableProps {
  settings: SettingsScreenProps
}

interface NamedFieldProps {
  fieldKind: FieldKind
  label: string
  placeholder: string
  startingText: string
}

function showHeading(heading: string) {
  return (
    <TableHead key={heading} style={looks.memberColumn}>
      {heading}
    </TableHead>
  )
}

function showMemberCell(label: string) {
  return (
    <TableCell key={label} style={looks.memberColumn}>
      {label}
    </TableCell>
  )
}

function showNamedField(fieldPart: FieldPart) {
  return (
    <NamedField
      key={fieldPart.id}
      fieldKind={fieldPart.fieldKind}
      label={fieldPart.label}
      placeholder={fieldPart.placeholder}
      startingText={fieldPart.startingText}
    />
  )
}

function NamedField({
  fieldKind,
  label,
  placeholder,
  startingText,
}: NamedFieldProps) {
  const [typedText, setTypedText] = useState(startingText)

  function typeField(nextTypedText: string) {
    setTypedText(nextTypedText)
  }

  return (
    <TextField
      fieldKind={fieldKind}
      label={label}
      onType={typeField}
      placeholder={placeholder}
      typedText={typedText}
    />
  )
}

function ProfileFields({ arrangement, settings }: ProfileFieldsProps) {
  const fieldParts: readonly FieldPart[] = [
    {
      fieldKind: 'text',
      id: 'name',
      label: settings.nameLabel,
      placeholder: settings.namePlaceholder,
      startingText: settings.nameText,
    },
    {
      fieldKind: 'email',
      id: 'email',
      label: settings.emailLabel,
      placeholder: settings.emailPlaceholder,
      startingText: settings.emailText,
    },
  ]

  const fieldsLook = pickProfileLook(arrangement)

  function showPairedField(fieldPart: FieldPart) {
    const namedField = showNamedField(fieldPart)

    return (
      <View key={fieldPart.id} style={looks.fieldShare}>
        {namedField}
      </View>
    )
  }

  const isPaired = arrangement == 'paired'

  if (isPaired) {
    return <View style={fieldsLook}>{fieldParts.map(showPairedField)}</View>
  }

  return <View style={fieldsLook}>{fieldParts.map(showNamedField)}</View>
}

function CompanyField({ settings }: CompanyFieldProps) {
  return (
    <NamedField
      fieldKind="text"
      label={settings.companyLabel}
      placeholder={settings.companyPlaceholder}
      startingText={settings.companyText}
    />
  )
}

function SavedLine({ isSaved, savedLine }: SavedLineProps) {
  const isHidden = isSaved == false

  if (isHidden) {
    return null
  }

  return <Text style={looks.saved}>{savedLine}</Text>
}

function PasswordFields({ settings }: PasswordFieldsProps) {
  const [isSaved, setIsSaved] = useState(false)

  const passwordParts: readonly FieldPart[] = [
    {
      fieldKind: 'password',
      id: 'current',
      label: settings.currentPasswordLabel,
      placeholder: settings.currentPasswordPlaceholder,
      startingText: '',
    },
    {
      fieldKind: 'password',
      id: 'next',
      label: settings.nextPasswordLabel,
      placeholder: settings.nextPasswordPlaceholder,
      startingText: '',
    },
  ]

  function savePassword() {
    setIsSaved(true)
  }

  return (
    <View style={looks.fieldStack}>
      {passwordParts.map(showNamedField)}

      <Button label={settings.saveLabel} onPress={savePassword} />

      <SavedLine isSaved={isSaved} savedLine={settings.savedLine} />
    </View>
  )
}

function AppearanceChoicePlate({
  choice,
  isPicked,
  label,
  onChoose,
}: AppearanceChoicePlateProps) {
  const plateLook = pickChoiceLook(isPicked)

  function chooseThis() {
    onChoose(choice)
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: isPicked }}
      onPress={chooseThis}
      style={plateLook}
    >
      <Text style={looks.choiceLabel}>{label}</Text>
    </Pressable>
  )
}

function AppearanceChoices({ settings }: AppearanceChoicesProps) {
  const [pickedChoice, setPickedChoice] = useState<AppearanceChoice>('light')
  const choiceParts: readonly AppearanceChoicePart[] = [
    { choice: 'light', label: settings.lightChoice },
    { choice: 'dark', label: settings.darkChoice },
  ]

  function chooseAppearance(nextChoice: AppearanceChoice) {
    setPickedChoice(nextChoice)
  }

  function showChoice(choicePart: AppearanceChoicePart) {
    const isPicked = choicePart.choice == pickedChoice

    return (
      <AppearanceChoicePlate
        key={choicePart.choice}
        choice={choicePart.choice}
        isPicked={isPicked}
        label={choicePart.label}
        onChoose={chooseAppearance}
      />
    )
  }

  return <View style={looks.choiceLine}>{choiceParts.map(showChoice)}</View>
}

function TeamList({ arrangement, members }: TeamListProps) {
  const listLook = pickTeamLook(arrangement)

  function showMember(member: SettingsMember) {
    const memberLook = pickMemberLook(arrangement)

    return (
      <View key={member.id} style={memberLook}>
        <Text style={looks.memberName}>{member.name}</Text>
        <Text style={looks.memberRole}>{member.role}</Text>
      </View>
    )
  }

  return <View style={listLook}>{members.map(showMember)}</View>
}

function BillingPanel({ arrangement, settings }: BillingPanelProps) {
  const panelLook = pickBillingLook(arrangement)
  const isPriceFirst = arrangement == 'priceLead'
  const lineIds = isPriceFirst ? ['price', 'plan'] : ['plan', 'price']

  function showBillingLine(lineId: string) {
    const isPlan = lineId == 'plan'

    if (isPlan) {
      const planLook = pickPlanLook(arrangement)

      return (
        <Text key={lineId} style={planLook}>
          {settings.planName}
        </Text>
      )
    }

    const priceLook = pickPriceLook(arrangement)

    return (
      <Text key={lineId} style={priceLook}>
        {settings.planPrice}
      </Text>
    )
  }

  return <View style={panelLook}>{lineIds.map(showBillingLine)}</View>
}

function NoticeLine({ arrangement, notice }: NoticeLineProps) {
  const [isOn, setIsOn] = useState(notice.isOn)
  const lineLook = pickNoticeLook(arrangement)

  function toggleNotice(nextIsOn: boolean) {
    setIsOn(nextIsOn)
  }

  return (
    <View style={lineLook}>
      <Text style={looks.noticeLabel}>{notice.label}</Text>
      <Switch isOn={isOn} onToggle={toggleNotice} />
    </View>
  )
}

function NoticeList({ arrangement, notices }: NoticeListProps) {
  function showNotice(notice: SettingsNotice) {
    return (
      <NoticeLine key={notice.id} arrangement={arrangement} notice={notice} />
    )
  }

  return <View style={looks.fieldStack}>{notices.map(showNotice)}</View>
}

function ConnectionList({ arrangement, connections }: ConnectionListProps) {
  const listLook = pickConnectionListLook(arrangement)

  function showConnection(connection: SettingsConnection) {
    const connectionLook = pickConnectionLook(arrangement)

    return (
      <View key={connection.id} style={connectionLook}>
        <Text style={looks.connectionName}>{connection.name}</Text>
        <Text style={looks.connectionStatus}>{connection.status}</Text>
      </View>
    )
  }

  return <View style={listLook}>{connections.map(showConnection)}</View>
}

function MembersTable({ settings }: MembersTableProps) {
  const headings = [settings.memberHeading, settings.roleHeading]

  function showMember(member: SettingsMember) {
    const cellLabels = [member.name, member.role]

    return <TableRow key={member.id}>{cellLabels.map(showMemberCell)}</TableRow>
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>{headings.map(showHeading)}</TableRow>
      </TableHeader>

      <TableBody>{settings.members.map(showMember)}</TableBody>
    </Table>
  )
}

function showPage(settings: SettingsScreenProps): ReactElement {
  switch (settings.page) {
    case 'profile':
      return <ProfileFields arrangement="stacked" settings={settings} />

    case 'profileTwo':
      return <ProfileFields arrangement="paired" settings={settings} />

    case 'profileThree':
      return <ProfileFields arrangement="narrow" settings={settings} />

    case 'company':
      return <CompanyField settings={settings} />

    case 'password':
      return <PasswordFields settings={settings} />

    case 'appearance':
      return <AppearanceChoices settings={settings} />

    case 'team':
      return <TeamList arrangement="lines" members={settings.members} />

    case 'teamTwo':
      return <TeamList arrangement="cards" members={settings.members} />

    case 'teamThree':
      return <TeamList arrangement="split" members={settings.members} />

    case 'members':
      return <MembersTable settings={settings} />

    case 'billing':
      return <BillingPanel arrangement="stacked" settings={settings} />

    case 'billingTwo':
      return <BillingPanel arrangement="beside" settings={settings} />

    case 'billingThree':
      return <BillingPanel arrangement="priceLead" settings={settings} />

    case 'billingFour':
      return <BillingPanel arrangement="card" settings={settings} />

    case 'billingFive':
      return <BillingPanel arrangement="band" settings={settings} />

    case 'billingSix':
      return <BillingPanel arrangement="centered" settings={settings} />

    case 'notifications':
      return <NoticeList arrangement="lines" notices={settings.notices} />

    case 'notificationsTwo':
      return <NoticeList arrangement="cards" notices={settings.notices} />

    case 'notificationsThree':
      return <NoticeList arrangement="switchFirst" notices={settings.notices} />

    case 'integrations':
      return (
        <ConnectionList
          arrangement="lines"
          connections={settings.connections}
        />
      )

    case 'integrationsTwo':
      return (
        <ConnectionList
          arrangement="cards"
          connections={settings.connections}
        />
      )
  }
}

export function SettingsScreen(settings: SettingsScreenProps) {
  const entrance = settings.entrance ?? 'rise'
  const pageMain = showPage(settings)

  return (
    <Entrance preset={entrance} style={looks.screen}>
      <View style={looks.screen}>
        <HeaderNavigation
          closeMenuLabel={settings.closeMenuLabel}
          currentCaption={settings.currentCaption}
          links={settings.links}
          menuLabel={settings.menuLabel}
          primaryAction={settings.primaryAction}
          productName={settings.productName}
          secondaryAction={settings.secondaryAction}
          tier="simple"
        />

        <View style={looks.main}>
          <Text accessibilityRole="header" style={looks.pageTitle}>
            {settings.pageTitle}
          </Text>

          <Text style={looks.pageNote}>{settings.pageNote}</Text>

          {pageMain}
        </View>
      </View>
    </Entrance>
  )
}

const choiceMinHeight = 72
const hairlineWidth = 1
const memberCardMinWidth = 160
const memberColumnWidth = 180
const narrowFieldWidth = 280
const settingsMainMaxWidth = 720

const looks = StyleSheet.create({
  screen: {
    width: '100%',
    backgroundColor: theme.background,
  },
  main: {
    gap: theme.dialogGap,
    maxWidth: settingsMainMaxWidth,
    padding: theme.dialogPadding,
    width: '100%',
  },
  pageTitle: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  pageNote: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  fieldStack: {
    gap: theme.dialogGap,
    width: '100%',
  },
  fieldLine: {
    flexDirection: 'row',
    gap: theme.dialogGap,
    width: '100%',
  },
  fieldNarrow: {
    alignSelf: 'center',
    gap: theme.dialogGap,
    maxWidth: narrowFieldWidth,
    width: '100%',
  },
  fieldShare: {
    flex: 1,
  },
  card: {
    backgroundColor: theme.background,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    borderWidth: hairlineWidth,
    gap: theme.captionGap,
    padding: theme.dialogPadding,
  },
  band: {
    backgroundColor: theme.secondary,
    borderRadius: theme.radiusLarge,
    gap: theme.captionGap,
    padding: theme.dialogPadding,
  },
  dividedLine: {
    alignItems: 'center',
    borderBottomColor: theme.border,
    borderBottomWidth: hairlineWidth,
    flexDirection: 'row',
    gap: theme.dialogGap,
    justifyContent: 'space-between',
    paddingVertical: theme.actionGap,
  },
  choiceLine: {
    flexDirection: 'row',
    gap: theme.dialogGap,
    width: '100%',
  },
  choice: {
    alignItems: 'center',
    borderRadius: theme.radiusLarge,
    borderWidth: hairlineWidth,
    flex: 1,
    justifyContent: 'center',
    minHeight: choiceMinHeight,
    padding: theme.dialogPadding,
  },
  choicePicked: {
    backgroundColor: theme.secondary,
    borderColor: theme.foreground,
  },
  choiceResting: {
    backgroundColor: theme.background,
    borderColor: theme.border,
  },
  choiceLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  teamCards: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.dialogGap,
    width: '100%',
  },
  memberCard: {
    flexGrow: 1,
    minWidth: memberCardMinWidth,
  },
  memberSplit: {
    borderBottomColor: theme.border,
    borderBottomWidth: hairlineWidth,
    gap: theme.captionGap,
    paddingVertical: theme.actionGap,
  },
  memberName: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  memberRole: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  memberColumn: {
    width: memberColumnWidth,
  },
  billingBeside: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: theme.dialogGap,
    justifyContent: 'space-between',
    width: '100%',
  },
  billingCentered: {
    alignItems: 'center',
    gap: theme.captionGap,
    width: '100%',
  },
  planName: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  planPrice: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
  priceLeadText: {
    color: theme.foreground,
    fontSize: theme.pageTitleSize,
    fontWeight: '600',
  },
  centeredText: {
    textAlign: 'center',
  },
  noticeCardLine: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: theme.dialogGap,
    justifyContent: 'space-between',
  },
  switchLead: {
    alignItems: 'center',
    backgroundColor: theme.secondary,
    borderRadius: theme.radiusMedium,
    flexDirection: 'row-reverse',
    gap: theme.dialogGap,
    justifyContent: 'space-between',
    padding: theme.actionGap,
  },
  noticeLabel: {
    color: theme.foreground,
    flexShrink: 1,
    fontSize: theme.labelSize,
  },
  connectionCards: {
    flexDirection: 'row',
    gap: theme.dialogGap,
    width: '100%',
  },
  connectionName: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  connectionStatus: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  saved: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
})

function pickProfileLook(arrangement: ProfileArrangement) {
  switch (arrangement) {
    case 'stacked':
      return looks.fieldStack

    case 'paired':
      return looks.fieldLine

    case 'narrow':
      return looks.fieldNarrow
  }
}

function pickChoiceLook(isPicked: boolean) {
  const isChoicePicked = isPicked

  if (isChoicePicked) {
    return [looks.choice, looks.choicePicked]
  }

  return [looks.choice, looks.choiceResting]
}

function pickTeamLook(arrangement: TeamArrangement) {
  switch (arrangement) {
    case 'lines':
      return looks.fieldStack

    case 'cards':
      return looks.teamCards

    case 'split':
      return looks.fieldStack
  }
}

function pickMemberLook(arrangement: TeamArrangement) {
  switch (arrangement) {
    case 'lines':
      return looks.dividedLine

    case 'cards':
      return [looks.card, looks.memberCard]

    case 'split':
      return looks.memberSplit
  }
}

function pickBillingLook(arrangement: BillingArrangement) {
  switch (arrangement) {
    case 'stacked':
      return looks.fieldStack

    case 'beside':
      return looks.billingBeside

    case 'priceLead':
      return looks.fieldStack

    case 'card':
      return [looks.card, looks.fieldStack]

    case 'band':
      return [looks.band, looks.fieldStack]

    case 'centered':
      return looks.billingCentered
  }
}

function pickPlanLook(arrangement: BillingArrangement) {
  const isCentered = arrangement == 'centered'

  if (isCentered) {
    return [looks.planName, looks.centeredText]
  }

  return looks.planName
}

function pickPriceLook(arrangement: BillingArrangement) {
  const isPriceLead = arrangement == 'priceLead'

  if (isPriceLead) {
    return looks.priceLeadText
  }

  const isCentered = arrangement == 'centered'

  if (isCentered) {
    return [looks.planPrice, looks.centeredText]
  }

  return looks.planPrice
}

function pickNoticeLook(arrangement: NoticeArrangement) {
  switch (arrangement) {
    case 'lines':
      return looks.dividedLine

    case 'cards':
      return [looks.card, looks.noticeCardLine]

    case 'switchFirst':
      return looks.switchLead
  }
}

function pickConnectionListLook(arrangement: ConnectionArrangement) {
  const isCards = arrangement == 'cards'

  if (isCards) {
    return looks.connectionCards
  }

  return looks.fieldStack
}

function pickConnectionLook(arrangement: ConnectionArrangement) {
  switch (arrangement) {
    case 'lines':
      return looks.dividedLine

    case 'cards':
      return [looks.card, looks.fieldShare]
  }
}
