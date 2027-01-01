import { Pressable, StyleSheet, View } from 'react-native'
import { AskPermissionScreen } from 'touchmade/ask-permission-screen'
import { Avatar } from 'touchmade/avatar'
import {
  type DashboardPart,
  DashboardScreen,
  type DashboardTask,
} from 'touchmade/dashboard-screen'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'
import { LegalScreen } from 'touchmade/legal-screen'
import { NotificationWeek } from 'touchmade/notification-week'
import type { ScreenInsets } from 'touchmade/parts/screen-insets'
import type { QuestionAnswers } from 'touchmade/questions-screen'
import { type SettingsGroup, SettingsScreen } from 'touchmade/settings-screen'

import legal from '@/components/screens/legal-screen/words.json'
import board from '@/copy/team-board.json'
import { giveFace } from '@/docs/example-apps/example-people'
import { TeamBoard } from '@/docs/example-apps/team-board-example'

import copy from './account.json'
import {
  hasTeam,
  listBoardRows,
  type Member,
  readFirstName,
  readTeamName,
} from './account-rules'

// What can be opened from the board and from the settings.
export interface OpenFromApp {
  invite: () => void
  notifications: () => void
  secondStep: () => void
}

function listTeamNames({ account, friends }: Member) {
  const joinedFriends = friends.filter(function isHere({ hasJoined }) {
    return hasJoined
  })
  const friendNames = joinedFriends.map(function readName({ name }) {
    return name
  })

  return [account.name, ...friendNames]
}

interface GrowingBoardProps {
  member: Member
  answers: QuestionAnswers
}

// The board of the questions, with the person who answers them on it.
export function GrowingBoard({ member, answers }: GrowingBoardProps) {
  const otherNames = board.people.slice(1)

  return (
    <TeamBoard answers={answers} names={[member.account.name, ...otherNames]} />
  )
}

interface HomeScreenProps {
  member: Member
  insets: ScreenInsets
  open: OpenFromApp
  onSettings: () => void
}

export function HomeScreen({
  member,
  insets,
  open,
  onSettings,
}: HomeScreenProps) {
  const { account, answers } = member
  const parts: DashboardPart[] = []

  if (hasTeam(member)) {
    const teamNames = listTeamNames(member)

    parts.push(
      {
        kind: 'own',
        id: 'board',
        children: (
          <View style={styles.board}>
            <TeamBoard
              answers={{ ...answers, people: teamNames.length }}
              names={teamNames}
            />
          </View>
        ),
      },
      {
        kind: 'tasks',
        id: 'set-up',
        title: copy.home.setUp,
        tasks: listOpenTasks(member, open),
      },
    )
  }

  return (
    <DashboardScreen
      action={
        <Pressable
          accessibilityLabel={copy.home.settings}
          accessibilityRole="button"
          style={styles.person}
          onPress={onSettings}
        >
          <Avatar entrance="none" name={account.name} size="lg" />
        </Pressable>
      }
      greeting={copy.home.greeting.replace(
        '{name}',
        readFirstName(account.name),
      )}
      insets={insets}
      line={readTeamName(answers) ?? copy.appName}
      parts={parts}
      words={{
        emptyTitle: copy.home.emptyTitle,
        emptyLine: copy.home.emptyLine,
        start: copy.home.start,
        open: copy.home.open,
        allDone: copy.home.allDone,
      }}
      onStart={open.invite}
    />
  )
}

function listOpenTasks(member: Member, open: OpenFromApp): DashboardTask[] {
  return [
    {
      id: 'invite',
      title: copy.home.invite,
      line: copy.home.inviteLine,
      done: hasTeam(member),
      onPress: open.invite,
    },
    {
      id: 'second-step',
      title: copy.home.secondStep,
      line: copy.home.secondStepLine,
      done: member.hasSecondStep,
      ...(member.hasSecondStep == false && { onPress: open.secondStep }),
    },
    {
      id: 'notifications',
      title: copy.home.notifications,
      line: copy.home.notificationsLine,
      done: member.notifications == 'allowed',
      onPress: open.notifications,
    },
  ]
}

interface NotificationsScreenProps {
  member: Member
  insets: ScreenInsets
  // Opens the question of the phone itself, and ends with its answer.
  onAsk: () => Promise<void>
  onOpenSettings: () => void
  onGoWithout: () => void
  onBack: () => void
}

export function NotificationsScreen({
  member,
  insets,
  onAsk,
  onOpenSettings,
  onGoWithout,
  onBack,
}: NotificationsScreenProps) {
  const { title, line, caption, given, ready, late, settingsSteps } =
    copy.notifications
  const [firstRow, secondRow, thirdRow] = listBoardRows(member.answers)

  return (
    <AskPermissionScreen
      blocked={member.notifications == 'refused'}
      example={
        <NotificationWeek
          appSign={
            <View style={styles.appSign}>
              <Icon
                color="primaryForeground"
                height={22}
                name="check-circle"
                width={22}
              />
            </View>
          }
          caption={caption}
          notifications={[
            { title: given, message: secondRow ?? '', at: 'Tue 09:40' },
            { title: ready, message: firstRow ?? '', at: 'Wed 16:05' },
            { title: late, message: thirdRow ?? '', at: 'Fri 08:30' },
          ]}
        />
      }
      insets={insets}
      line={line}
      permission="notifications"
      settingsSteps={settingsSteps}
      title={title}
      onAllow={onAsk}
      onBack={onBack}
      onGoWithout={onGoWithout}
      onLater={onGoWithout}
      onOpenSettings={onOpenSettings}
    />
  )
}

interface AccountSettingsProps {
  member: Member
  insets: ScreenInsets
  open: OpenFromApp
  onPassword: () => void
  onPrivacy: () => void
  onFaceChange: (opensWithFace: boolean) => void
  onLock: () => void
  onSignOut: () => void
  onBack: () => void
}

export function AccountSettings({
  member,
  insets,
  open,
  onPassword,
  onPrivacy,
  onFaceChange,
  onLock,
  onSignOut,
  onBack,
}: AccountSettingsProps) {
  const words = copy.settings
  const { account, hasOwnPassword } = member
  let notifications = words.off

  if (member.notifications == 'allowed') {
    notifications = words.on
  }

  const groups: SettingsGroup[] = [
    {
      id: 'safety',
      title: words.safety,
      rows: [
        {
          kind: 'link',
          id: 'password',
          icon: 'key',
          title: words.password,
          ...(hasOwnPassword && { value: words.passwordChanged }),
          onPress: onPassword,
        },
        pickSecondStepRow(member, open.secondStep),
        {
          kind: 'switch',
          id: 'face',
          icon: 'lock',
          title: words.face,
          checked: member.opensWithFace,
          onChange: onFaceChange,
        },
      ],
    },
    {
      id: 'app',
      title: words.app,
      rows: [
        {
          kind: 'link',
          id: 'notifications',
          icon: 'bell',
          title: words.notifications,
          value: notifications,
          onPress: open.notifications,
        },
        {
          kind: 'link',
          id: 'privacy',
          icon: 'eye',
          title: words.privacy,
          onPress: onPrivacy,
        },
        {
          kind: 'link',
          id: 'invite',
          icon: 'people',
          title: words.invite,
          onPress: open.invite,
        },
      ],
    },
    {
      id: 'account',
      title: words.account,
      rows: [
        {
          kind: 'action',
          id: 'lock',
          icon: 'mobile',
          title: words.lock,
          onPress: onLock,
        },
        {
          kind: 'action',
          id: 'sign-out',
          icon: 'log-out',
          title: words.signOut,
          onPress: onSignOut,
        },
      ],
    },
  ]

  return (
    <SettingsScreen
      groups={groups}
      insets={insets}
      person={giveFace({ name: account.name, line: account.email })}
      version={words.version}
      onBack={onBack}
    />
  )
}

function pickSecondStepRow({ hasSecondStep }: Member, onPress: () => void) {
  const { secondStep, on, off } = copy.settings
  const shared = {
    id: 'second-step',
    icon: 'mobile',
    title: secondStep,
  } as const

  if (hasSecondStep) {
    return { ...shared, kind: 'value', value: on } as const
  }

  return { ...shared, kind: 'link', value: off, onPress } as const
}

interface PhoneSettingsProps {
  member: Member
  insets: ScreenInsets
  onChange: (isAllowed: boolean) => void
  onBack: () => void
}

// The settings of the phone, where the switch of a refused permission stands.
export function PhoneSettings({
  member,
  insets,
  onChange,
  onBack,
}: PhoneSettingsProps) {
  const { title, allow, allowLine } = copy.phoneSettings

  return (
    <SettingsScreen
      groups={[
        {
          id: 'app',
          rows: [
            {
              kind: 'switch',
              id: 'allow',
              icon: 'bell',
              title: allow,
              line: allowLine,
              checked: member.notifications == 'allowed',
              onChange,
            },
          ],
        },
      ]}
      insets={insets}
      words={{ title }}
      onBack={onBack}
    />
  )
}

export type LegalText = 'terms' | 'privacy'

interface LegalSheetProps {
  text: LegalText
  insets: ScreenInsets
  onBack: () => void
}

export function LegalSheet({ text, insets, onBack }: LegalSheetProps) {
  return <LegalScreen {...legal[text]} insets={insets} onBack={onBack} />
}

const styles = StyleSheet.create({
  board: {
    height: 210,
  },
  person: {
    borderRadius: 32,
  },
  appSign: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    borderCurve: 'continuous',
    backgroundColor: design.primary,
  },
})
