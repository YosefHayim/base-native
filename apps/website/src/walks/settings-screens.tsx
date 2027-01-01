import { StyleSheet, View } from 'react-native'
import { Chart } from 'touchmade/chart'
import type { AppNotification } from 'touchmade/notifications-screen'
import { ScreenButton } from 'touchmade/parts/screen-button'
import { ScreenFrame } from 'touchmade/parts/screen-frame'
import type { ScreenInsets } from 'touchmade/parts/screen-insets'
import { ScreenRow, ScreenRowGroup } from 'touchmade/screen-row'
import { type SettingsGroup, SettingsScreen } from 'touchmade/settings-screen'
import type { PaywallPeriod } from 'touchmade-source/screens/paywall-dates'

import legal from '@/components/screens/legal-screen/words.json'
import profileCopy from '@/components/screens/profile-screen/words.json'
import settingsCopy from '@/components/screens/settings-screen/words.json'
import { noa } from '@/docs/example-apps/example-people'
import { listSettingRows } from '@/docs/example-apps/settings-example'

import { FilePicture } from './sent-files'
import copy from './settings.json'
import { type Plan, writeDay } from './settings-rules'
import type { SettingsWalkScreen } from './settings-steps'
import type { SettingsServer } from './use-settings'

// The same on every screen that shows it, so the photo flies between them.
export const MY_PICTURE = 'me'

export function drawPhoto({ photo }: SettingsServer['member']) {
  if (photo == null) {
    return undefined
  }

  return <FilePicture file={photo} />
}

function writePlan(plan: Plan | null) {
  if (plan == null) {
    return copy.rows.noPlus
  }

  if (plan.isFree) {
    return copy.plan.freeUntilValue.replace(
      '{date}',
      writeDay(plan.nextPaymentOn),
    )
  }

  return copy.plan.active
}

function writeUnread(notifications: readonly AppNotification[]) {
  const unread = notifications.filter(function isUnread({ read }) {
    return read == false
  })

  if (unread.length == 0) {
    return copy.rows.allRead
  }

  return copy.rows.unread.replace('{count}', String(unread.length))
}

interface MySettingsProps {
  server: SettingsServer
  insets: ScreenInsets
  onOpen: (screen: SettingsWalkScreen) => void
  onSignOut: () => void
}

// Every row of these settings changes something here or opens a screen.
export function MySettings({
  server,
  insets,
  onOpen,
  onSignOut,
}: MySettingsProps) {
  const { member, switches, news } = server
  const { rows, groups: titles } = copy
  const { look, news: newsRows, privacy } = listSettingRows(switches)
  let password = settingsCopy.password.value
  let terms = rows.termsChanged

  if (member.hasNewPassword) {
    password = rows.changedToday
  }

  if (member.hasAgreed) {
    terms = rows.termsAgreed
  }

  const joinedFriends = member.friends.filter(function isHere({ hasJoined }) {
    return hasJoined
  })

  function openPlan() {
    if (member.plan == null) {
      onOpen({ name: 'paywall' })
      return
    }

    onOpen({ name: 'plan' })
  }

  const groups: SettingsGroup[] = [
    {
      id: 'plus',
      title: titles.plus,
      rows: [
        {
          kind: 'link',
          id: 'plus',
          icon: 'flame',
          title: rows.plus,
          line: rows.plusLine,
          value: writePlan(member.plan),
          onPress: openPlan,
        },
      ],
    },
    { id: 'look', title: settingsCopy.groups.look, rows: look },
    {
      id: 'news',
      title: settingsCopy.groups.news,
      note: settingsCopy.groups.newsNote,
      rows: [
        {
          kind: 'link',
          id: 'notifications',
          icon: 'bell',
          title: rows.notifications,
          value: writeUnread(news.notifications),
          onPress() {
            onOpen({ name: 'notifications' })
          },
        },
        ...newsRows,
      ],
    },
    {
      id: 'privacy',
      title: settingsCopy.groups.privacy,
      rows: [
        ...privacy,
        {
          kind: 'link',
          id: 'privacy-choices',
          icon: 'shield',
          title: rows.privacy,
          ...(member.privacyIds != null && { value: rows.privacyChosen }),
          onPress() {
            onOpen({ name: 'privacy' })
          },
        },
        {
          kind: 'link',
          id: 'terms',
          icon: 'file',
          title: rows.terms,
          value: terms,
          onPress() {
            onOpen({ name: 'legal', text: 'terms' })
          },
        },
        {
          kind: 'link',
          id: 'policy',
          icon: 'lock',
          title: rows.policy,
          onPress() {
            onOpen({ name: 'legal', text: 'privacy' })
          },
        },
      ],
    },
    {
      id: 'people',
      title: titles.people,
      rows: [
        {
          kind: 'link',
          id: 'invite',
          icon: 'people',
          title: rows.invite,
          value: rows.joined.replace('{count}', String(joinedFriends.length)),
          onPress() {
            onOpen({ name: 'invite' })
          },
        },
        {
          kind: 'link',
          id: 'help',
          icon: 'help',
          title: rows.help,
          alsoCalled: rows.helpAlsoCalled,
          onPress() {
            onOpen({ name: 'help' })
          },
        },
        {
          kind: 'link',
          id: 'feedback',
          icon: 'comment',
          title: rows.feedback,
          onPress() {
            onOpen({ name: 'feedback', startsWith: '' })
          },
        },
      ],
    },
    {
      id: 'account',
      title: settingsCopy.groups.account,
      rows: [
        {
          kind: 'link',
          id: 'password',
          icon: 'key',
          title: settingsCopy.password.title,
          value: password,
          onPress() {
            onOpen({ name: 'password' })
          },
        },
        {
          ...settingsCopy.storage,
          kind: 'value',
          id: 'storage',
          icon: 'cloud',
        },
        {
          kind: 'action',
          id: 'sign-out',
          icon: 'log-out',
          title: settingsCopy.signOut,
          onPress: onSignOut,
        },
        {
          kind: 'danger',
          id: 'delete-account',
          icon: 'delete',
          title: settingsCopy.deleteAccount,
          onPress() {
            onOpen({ name: 'delete-account' })
          },
        },
      ],
    },
  ]

  return (
    <SettingsScreen
      groups={groups}
      insets={insets}
      person={{
        name: member.profile.name,
        line: settingsCopy.person.line,
        picture: drawPhoto(member),
        person: noa,
        flyingPictureId: MY_PICTURE,
        onPress() {
          onOpen({ name: 'profile' })
        },
      }}
      version={settingsCopy.version}
    />
  )
}

interface FiringScreenProps {
  firingId: string
  hasPlus: boolean
  insets: ScreenInsets
  onSeeCurve: () => void
  onBack: () => void
}

// One firing with its facts. The curve comes with Kiln Plus.
export function FiringScreen({
  firingId,
  hasPlus,
  insets,
  onSeeCurve,
  onBack,
}: FiringScreenProps) {
  const words = copy.firing
  const facts = copy.firings.find(function isThis({ id }) {
    return id == firingId
  })
  const firing = profileCopy.firings.rows.find(function isThis({ id }) {
    return id == firingId
  })

  if (facts == null || firing == null) {
    return null
  }

  const heat = facts.heat.map(function readHour(amount, hour) {
    return { label: words.hour.replace('{hour}', String(hour)), amount }
  })

  return (
    <ScreenFrame
      insets={insets}
      line={firing.line}
      title={firing.title}
      onBack={onBack}
    >
      <ScreenRowGroup>
        <ScreenRow title={words.kiln} value={facts.kiln} />
        <ScreenRow title={words.warmest} value={facts.warmest} />
        <ScreenRow title={words.duration} value={facts.duration} />
        <ScreenRow title={words.day} value={firing.value} />
      </ScreenRowGroup>

      {hasPlus && (
        <ScreenRowGroup title={words.curve}>
          <View style={styles.curve}>
            <Chart
              formatValue={writeDegrees}
              series={[{ name: facts.kiln, readings: heat }]}
              type="area"
            />
          </View>
        </ScreenRowGroup>
      )}

      {hasPlus == false && (
        <ScreenRowGroup note={words.curveLine} title={words.curve}>
          <View style={styles.curve}>
            <ScreenButton
              label={words.seeCurve}
              variant="outline"
              onPress={onSeeCurve}
            />
          </View>
        </ScreenRowGroup>
      )}
    </ScreenFrame>
  )
}

function writeDegrees(amount: number) {
  return copy.firing.degrees.replace('{amount}', String(amount))
}

interface NoticeScreenProps {
  notification: AppNotification
  insets: ScreenInsets
  onBack: () => void
}

const momentWriter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
})

// One thing that happened, with everything the app knows about it.
export function NoticeScreen({
  notification,
  insets,
  onBack,
}: NoticeScreenProps) {
  const { title, line, at, person, actions, answer } = notification
  const chosenAction = actions?.find(function isChosen({ id }) {
    return id == answer
  })

  return (
    <ScreenFrame insets={insets} line={line} title={title} onBack={onBack}>
      <ScreenRowGroup>
        <ScreenRow title={copy.notice.when} value={momentWriter.format(at)} />
        {person != null && (
          <ScreenRow title={copy.notice.from} value={person.name} />
        )}
        {chosenAction != null && <ScreenRow title={chosenAction.answered} />}
      </ScreenRowGroup>
    </ScreenFrame>
  )
}

interface PlanScreenProps {
  plan: Plan
  insets: ScreenInsets
  onPeriodChange: (period: PaywallPeriod) => void
  onStop: () => void
  onBack: () => void
}

// What somebody pays, when, and the way out of it.
export function PlanScreen({
  plan,
  insets,
  onPeriodChange,
  onStop,
  onBack,
}: PlanScreenProps) {
  const words = copy.plan
  let dateTitle = words.nextPayment

  if (plan.isFree) {
    dateTitle = words.freeUntil
  }

  return (
    <SettingsScreen
      groups={[
        {
          id: 'plan',
          note: words.note,
          rows: [
            {
              kind: 'choice',
              id: 'period',
              icon: 'card',
              title: words.plan,
              choices: [
                { id: 'year', label: words.year },
                { id: 'month', label: words.month },
              ],
              chosenId: plan.period,
              onChoose(period) {
                if (period == 'year' || period == 'month') {
                  onPeriodChange(period)
                }
              },
            },
            {
              kind: 'value',
              id: 'date',
              icon: 'calendar',
              title: dateTitle,
              value: writeDay(plan.nextPaymentOn),
            },
          ],
        },
        {
          id: 'stop',
          rows: [
            {
              kind: 'danger',
              id: 'stop',
              icon: 'close',
              title: words.stop,
              onPress: onStop,
            },
          ],
        },
      ]}
      insets={insets}
      words={{ title: words.title }}
      onBack={onBack}
    />
  )
}

export function pickLegalText(text: 'terms' | 'privacy') {
  return legal[text]
}

const styles = StyleSheet.create({
  curve: {
    paddingVertical: 12,
  },
})
