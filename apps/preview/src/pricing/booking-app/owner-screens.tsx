import { type ReactNode, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Avatar } from 'touchmade/avatar'
import { ConfirmSlider } from 'touchmade/confirm-slider'
import { DayAgenda } from 'touchmade/day-agenda'
import { design } from 'touchmade/design'
import { InboxScreen } from 'touchmade/inbox-screen'
import { SearchBar } from 'touchmade/search-bar'
import { TabBar, type TabBarTab } from 'touchmade/tab-bar'
import words from '@/copy/pricing.json'
import {
  clientName,
  listVisits,
  openDates,
  readDate,
  readMinutes,
} from './salon'
import {
  AppPage,
  FactLine,
  PersonSign,
  phoneInsets,
  Sheet,
  SheetLine,
} from './screen-parts'
import { ChosenService } from './service-picture'
import {
  type AppScreenProps,
  doNothing,
  pickVisitService,
  readBookedVisit,
  writeShortWeekday,
  writeStory,
  writeTime,
  writeVisitDate,
  writeWeekday,
} from './story'

const copy = words.owner

const tabs: TabBarTab[] = [
  makeTab('diary', copy.tabs.diary, 'calendar'),
  makeTab('clients', copy.tabs.clients, 'people'),
  makeTab('takings', copy.tabs.takings, 'coins'),
  makeTab('more', copy.tabs.more, 'menu'),
]

function makeTab(
  name: string,
  label: string,
  icon: TabBarTab['icon'],
): TabBarTab {
  return { name, label, icon, count: null, hasDot: false }
}

interface OwnerPageProps {
  title: string
  line?: string
  openTab: string
  children: ReactNode
  onNext: () => void
}

export function OwnerPage({
  title,
  line,
  openTab,
  children,
  onNext,
}: OwnerPageProps) {
  return (
    <View style={styles.app}>
      <View style={styles.page}>
        <View>
          <Text style={styles.title}>{title}</Text>
          {line != null && <Text style={styles.line}>{line}</Text>}
        </View>
        {children}
      </View>
      <View style={styles.tabs}>
        <TabBar
          entrance="none"
          tabs={tabs}
          value={openTab}
          onValueChange={onNext}
        />
      </View>
    </View>
  )
}

const FIRST_SHOWN_HOUR = 9
const LAST_SHOWN_HOUR = 19

export function Diary({ story, onNext }: AppScreenProps) {
  const visits = listVisits(
    readDate(story.start),
    story.services,
    readBookedVisit(story),
  )

  const events = visits.map(function showVisit(visit) {
    const event = {
      id: `${visit.client} ${visit.from}`,
      title: visit.client,
      description: visit.service.name,
      from: visit.from,
      to: visit.to,
    }

    if (visit.client == clientName) {
      return { ...event, variant: 'primary' as const }
    }

    return event
  })

  return (
    <OwnerPage
      line={copy.visitCount.replace('{count}', String(visits.length))}
      openTab="diary"
      title={writeWeekday(story.start)}
      onNext={onNext}
    >
      <DayAgenda
        events={events}
        fromHour={FIRST_SHOWN_HOUR}
        size="sm"
        style={styles.agenda}
        toHour={LAST_SHOWN_HOUR}
        onEventPress={function openStoryVisit({ title }) {
          if (title == clientName) {
            onNext()
          }
        }}
      />
    </OwnerPage>
  )
}

export function VisitRequest({ story, onNext, onBack }: AppScreenProps) {
  const [hasCome, setHasCome] = useState(false)
  const service = pickVisitService(story)

  return (
    <AppPage
      footer={
        <ConfirmSlider
          confirmed={hasCome}
          confirmedLabel={copy.cameDone}
          entrance="none"
          label={copy.came}
          onConfirm={function finishVisit() {
            setHasCome(true)
          }}
        />
      }
      line={copy.requestLine}
      title={copy.requestTitle}
      onBack={onBack}
    >
      <Sheet>
        <View style={styles.person}>
          <Avatar entrance="none" name={clientName} size="lg" />
          <View>
            <Text style={styles.name}>{clientName}</Text>
            <Text style={styles.line}>{writeVisitDate(story.start)}</Text>
          </View>
        </View>
        <SheetLine />
        <ChosenService service={service} story={story} />
        <FactLine
          label={words.client.deposit}
          text={writeStory(words.client.depositPaid, story)}
        />
      </Sheet>

      <View>
        <Text style={styles.label}>{copy.note}</Text>
        <Text style={styles.body}>{copy.noteText}</Text>
      </View>

      <Pressable
        accessibilityRole="button"
        style={styles.missed}
        onPress={onNext}
      >
        <Text style={styles.missedWords}>{copy.missed}</Text>
        <Text style={styles.line}>{writeStory(copy.missedLine, story)}</Text>
      </Pressable>
    </AppPage>
  )
}

const OPENING_MINUTE = readMinutes('09:00')
const CLOSING_MINUTE = readMinutes('19:00')
const WEEK_HEIGHT = 440

export function Week({ story, onNext }: AppScreenProps) {
  const storyVisit = readBookedVisit(story)
  const minuteHeight = WEEK_HEIGHT / (CLOSING_MINUTE - OPENING_MINUTE)

  return (
    <OwnerPage
      line={copy.weekLine}
      openTab="diary"
      title={copy.weekTitle}
      onNext={onNext}
    >
      <View style={styles.week}>
        {openDates.map(function showDay(date) {
          const visits = listVisits(date, story.services, storyVisit)

          return (
            <View key={date} style={styles.weekDay}>
              <Text style={styles.weekDayName}>
                {writeShortWeekday(new Date(date))}
              </Text>
              <View style={styles.weekColumn}>
                {visits.map(function showVisit(visit) {
                  const isStoryVisit = visit.client == clientName
                  const [firstName] = visit.client.split(' ')

                  return (
                    <View
                      key={visit.from}
                      style={[
                        styles.weekVisit,
                        isStoryVisit && styles.storyVisit,
                        {
                          top: (visit.from - OPENING_MINUTE) * minuteHeight,
                          height: (visit.to - visit.from) * minuteHeight - 3,
                        },
                      ]}
                    >
                      <Text
                        numberOfLines={1}
                        style={[
                          styles.weekVisitName,
                          isStoryVisit && styles.storyVisitName,
                        ]}
                      >
                        {firstName}
                      </Text>
                    </View>
                  )
                })}
              </View>
            </View>
          )
        })}
      </View>
    </OwnerPage>
  )
}

const SHOWN_CLIENTS = 7

export function Clients({ story, onNext }: AppScreenProps) {
  const [searched, setSearched] = useState('')
  const storyVisit = readBookedVisit(story)
  const storyDate = readDate(story.start)

  const allVisits = openDates.flatMap(function listDay(date) {
    return listVisits(date, story.services, storyVisit).map(
      function addDay(visit) {
        return { ...visit, date }
      },
    )
  })

  const foundVisits = allVisits.filter(function fitsSearch(visit) {
    return visit.client.toLowerCase().includes(searched.trim().toLowerCase())
  })

  let shownVisits = foundVisits.slice(0, SHOWN_CLIENTS)

  // Without a search the list starts at the day of the story.
  if (searched == '') {
    const comingVisits = allVisits.filter(function isStillToCome({ date }) {
      return date >= storyDate
    })

    shownVisits = comingVisits.slice(0, SHOWN_CLIENTS)
  }

  return (
    <OwnerPage openTab="clients" title={copy.clientsTitle} onNext={onNext}>
      <SearchBar
        entrance="none"
        placeholder={copy.clientsSearch}
        value={searched}
        onChangeText={setSearched}
      />
      <View>
        {shownVisits.map(function showClient(visit) {
          return (
            <Pressable
              key={visit.client}
              accessibilityRole="button"
              style={styles.client}
              onPress={onNext}
            >
              <PersonSign name={visit.client} />
              <View style={styles.clientWords}>
                <Text numberOfLines={1} style={styles.name}>
                  {visit.client}
                </Text>
                <Text numberOfLines={1} style={styles.line}>
                  {visit.service.name}
                </Text>
              </View>
              <Text style={styles.line}>
                {writeMoment(visit.date, visit.from)}
              </Text>
            </Pressable>
          )
        })}
      </View>
    </OwnerPage>
  )
}

const MINUTE_MILLISECONDS = 60 * 1000

function writeMoment(date: string, minute: number) {
  const midnight = new Date(date)
  const start = new Date(midnight.getTime() + minute * MINUTE_MILLISECONDS)

  return `${writeShortWeekday(start)} ${writeTime(start)}`
}

export function Inbox({ onNext }: AppScreenProps) {
  const [conversations, setConversations] = useState(copy.inbox)

  function changeRead(conversationId: string, isRead: boolean) {
    setConversations(
      conversations.map(function changeOne(conversation) {
        if (conversation.id == conversationId) {
          return { ...conversation, unreadCount: Number(isRead == false) }
        }

        return conversation
      }),
    )
  }

  return (
    <InboxScreen
      conversations={conversations}
      insets={phoneInsets}
      onCompose={doNothing}
      onOpen={onNext}
      onReadChange={changeRead}
    />
  )
}

const styles = StyleSheet.create({
  app: {
    flex: 1,
  },
  page: {
    flex: 1,
    gap: 18,
    overflow: 'hidden',
    paddingHorizontal: 20,
    paddingTop: phoneInsets.top + 6,
  },
  tabs: {
    paddingBottom: 18,
  },
  title: {
    color: design.foreground,
    fontSize: 30,
    fontWeight: '600',
    letterSpacing: -0.9,
    lineHeight: 36,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
    lineHeight: 21,
  },
  name: {
    color: design.foreground,
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: -0.2,
    lineHeight: 22,
  },
  label: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
  body: {
    marginTop: 2,
    color: design.foreground,
    fontSize: 16,
    lineHeight: 23,
  },
  agenda: {
    marginHorizontal: -4,
  },
  person: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  missed: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: design.border,
  },
  missedWords: {
    color: design.destructiveInk,
    fontSize: 16,
    fontWeight: '500',
    lineHeight: 23,
  },
  week: {
    flexDirection: 'row',
    gap: 8,
  },
  weekDay: {
    flex: 1,
    gap: 8,
  },
  weekDayName: {
    color: design.mutedForeground,
    fontSize: 14,
    textAlign: 'center',
  },
  weekColumn: {
    height: WEEK_HEIGHT,
    borderRadius: 10,
    backgroundColor: design.accent,
  },
  weekVisit: {
    position: 'absolute',
    start: 3,
    end: 3,
    overflow: 'hidden',
    paddingHorizontal: 6,
    paddingTop: 3,
    borderRadius: 8,
    borderCurve: 'continuous',
    backgroundColor: design.switchTrack,
  },
  storyVisit: {
    backgroundColor: design.primary,
  },
  weekVisitName: {
    color: design.foreground,
    fontSize: 11,
    fontWeight: '500',
    lineHeight: 15,
  },
  storyVisitName: {
    color: design.primaryForeground,
  },
  client: {
    height: 58,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  clientWords: {
    flex: 1,
    minWidth: 0,
  },
})
