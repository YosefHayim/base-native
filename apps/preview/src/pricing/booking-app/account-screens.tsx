import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { CreditCard } from 'touchmade/credit-card'
import { DeleteAccountScreen } from 'touchmade/delete-account-screen'
import { design } from 'touchmade/design'
import { ProfileScreen } from 'touchmade/profile-screen'
import { type SavedCard, SavedCards } from 'touchmade/saved-cards'
import { ScreenRow, ScreenRowGroup } from 'touchmade/screen-row'
import { type SettingsGroup, SettingsScreen } from 'touchmade/settings-screen'
import words from '@/copy/pricing.json'
import { exampleApp } from '@/docs/example-apps/example-app'
import { pickPlace } from '@/pricing/pick-place'
import { clientName, firstServices } from './salon'
import { AppPage, phoneInsets, RowSign } from './screen-parts'
import { ServicePicture } from './service-picture'
import {
  type AppScreenProps,
  doNothing,
  pickVisitService,
  readCalendarDay,
  writePrice,
  writeShortDate,
  writeStory,
} from './story'

const copy = words.client

export function Profile({ story, onNext, onBack }: AppScreenProps) {
  const service = pickVisitService(story)

  return (
    <ProfileScreen
      insets={phoneInsets}
      numbers={[
        {
          id: 'visits',
          amount: String(copy.past.length),
          label: copy.profileNumbers.visits,
        },
        {
          id: 'next',
          amount: writeShortDate(story.start),
          label: copy.profileNumbers.next,
        },
      ]}
      person={{ name: clientName, line: copy.profileLine }}
      sections={[
        {
          id: 'usual',
          title: copy.profileUsual,
          children: (
            <ScreenRowGroup>
              <ScreenRow
                line={writeStory(copy.withStaff, story)}
                sign={
                  <ServicePicture height={40} service={service} width={50} />
                }
                title={service.name}
                value={writePrice(service.price)}
                onPress={onNext}
              />
            </ScreenRowGroup>
          ),
        },
        {
          id: 'more',
          title: copy.profileMore,
          children: (
            <ScreenRowGroup>
              <ScreenRow
                sign={<RowSign icon="calendar" />}
                title={copy.profileVisits}
                onPress={onNext}
              />
              <ScreenRow
                sign={<RowSign icon="settings" />}
                title={copy.profileSettings}
                onPress={onNext}
              />
            </ScreenRowGroup>
          ),
        },
      ]}
      onBack={onBack}
      onEdit={doNothing}
    />
  )
}

export function PastVisits({ story, onNext, onBack }: AppScreenProps) {
  return (
    <AppPage title={copy.pastTitle} onBack={onBack}>
      <View>
        {copy.past.map(function showPastVisit(visit) {
          const service = pickPlace(story.services, visit.service)
          // A price that is changed today changes no visit that is over.
          const paidPrice = pickPlace(firstServices, visit.service).price

          return (
            <View key={visit.date} style={styles.past}>
              <ServicePicture height={48} service={service} width={60} />
              <View style={styles.pastWords}>
                <Text numberOfLines={1} style={styles.pastName}>
                  {service.name}
                </Text>
                <Text style={styles.pastLine}>
                  {`${visit.date}, ${writePrice(paidPrice)}`}
                </Text>
              </View>
              <Button
                entrance="none"
                label={copy.again}
                size="sm"
                variant="outline"
                onPress={onNext}
              />
            </View>
          )
        })}
      </View>
    </AppPage>
  )
}

const savedCards: SavedCard[] = [
  {
    id: 'private',
    brand: copy.privateCard,
    lastDigits: '4242',
    expiryMonth: 8,
    expiryYear: 2029,
  },
  {
    id: 'work',
    brand: copy.workCard,
    lastDigits: '8210',
    expiryMonth: 2,
    expiryYear: 2031,
    color: '#26262b',
  },
]

const CARD_WIDTH = 282

export function Cards({ story, onBack }: AppScreenProps) {
  return (
    <AppPage line={copy.cardsLine} title={copy.cardsTitle} onBack={onBack}>
      <CreditCard
        company={copy.privateCard}
        entrance="none"
        expiry="08/29"
        holder={clientName}
        lastDigits="4242"
        width={CARD_WIDTH}
      />
      <SavedCards
        cards={savedCards}
        defaultValue="private"
        entrance="none"
        label={copy.losses.cards}
        today={readCalendarDay(story.start)}
        onAddPress={doNothing}
      />
    </AppPage>
  )
}

export function Settings({ onNext, onBack }: AppScreenProps) {
  const [isReminded, setIsReminded] = useState(true)
  const [isMoveTold, setIsMoveTold] = useState(true)
  const [hasOffers, setHasOffers] = useState(false)
  const [usesFaceId, setUsesFaceId] = useState(true)

  const groups: SettingsGroup[] = [
    {
      id: 'news',
      title: copy.settingsNews,
      rows: [
        {
          kind: 'switch',
          id: 'reminder',
          title: copy.settingsReminder,
          icon: 'bell',
          checked: isReminded,
          onChange: setIsReminded,
        },
        {
          kind: 'switch',
          id: 'moved',
          title: copy.settingsMoved,
          icon: 'calendar',
          checked: isMoveTold,
          onChange: setIsMoveTold,
        },
        {
          kind: 'switch',
          id: 'offers',
          title: copy.settingsOffers,
          icon: 'tag',
          checked: hasOffers,
          onChange: setHasOffers,
        },
      ],
    },
    {
      id: 'app',
      title: copy.settingsApp,
      rows: [
        {
          kind: 'value',
          id: 'language',
          title: copy.settingsLanguage,
          icon: 'globe',
          value: 'English',
        },
        {
          kind: 'switch',
          id: 'face-id',
          title: copy.settingsFaceId,
          icon: 'fingerprint',
          checked: usesFaceId,
          onChange: setUsesFaceId,
        },
      ],
    },
    {
      id: 'account',
      title: copy.settingsAccount,
      rows: [
        {
          kind: 'link',
          id: 'password',
          title: copy.settingsPassword,
          icon: 'key',
          onPress: doNothing,
        },
        {
          kind: 'action',
          id: 'sign-out',
          title: copy.settingsSignOut,
          icon: 'log-out',
          onPress: doNothing,
        },
        {
          kind: 'danger',
          id: 'delete',
          title: copy.settingsDelete,
          icon: 'delete',
          onPress: onNext,
        },
      ],
    },
  ]

  return (
    <SettingsScreen
      groups={groups}
      insets={phoneInsets}
      person={{ name: clientName, line: copy.email }}
      onBack={onBack}
    />
  )
}

const losses = [
  { id: 'visits', count: copy.past.length, label: copy.losses.visits },
  { id: 'cards', count: savedCards.length, label: copy.losses.cards },
]

export function DeleteAccount({ onBack }: AppScreenProps) {
  return (
    <DeleteAccountScreen
      insets={phoneInsets}
      locale="en-US"
      losses={losses}
      reasons={copy.leavingReasons}
      words={{ line: copy.deleteLine }}
      onBack={onBack}
      onDelete={exampleApp.saysYes}
    />
  )
}

const styles = StyleSheet.create({
  past: {
    minHeight: 78,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: design.border,
  },
  pastWords: {
    flex: 1,
    minWidth: 0,
    gap: 1,
  },
  pastName: {
    color: design.foreground,
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: -0.2,
    lineHeight: 23,
  },
  pastLine: {
    color: design.mutedForeground,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
    lineHeight: 21,
  },
})
