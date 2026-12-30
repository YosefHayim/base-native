import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { ApprovalCard, type ApprovalValue } from 'touchmade/approval-card'
import { Button } from 'touchmade/button'
import { CrossFade } from 'touchmade/cross-fade'
import { design } from 'touchmade/design'

import copy from '@/copy/approval-card.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

interface CalendarEvent {
  time: string
  name: string
}

interface CalendarDayProps {
  dayName: string
  events: readonly CalendarEvent[]
}

export function ApprovalCardShowcase() {
  const [answer, setAnswer] = useState<ApprovalValue>('waiting')

  function askAgain() {
    setAnswer('waiting')
  }

  function listEvents(dayId: string): readonly CalendarEvent[] {
    const isMoved = answer == 'approved'

    if (dayId == 'thursday' && isMoved) {
      return [copy.showcaseReview]
    }

    if (dayId == 'thursday') {
      return [copy.showcaseReview, copy.showcaseOldVisit]
    }

    if (isMoved) {
      return [copy.showcaseNewVisit, copy.showcaseLunch]
    }

    return [copy.showcaseLunch]
  }

  return (
    <ShowcaseSheet>
      <View style={styles.days}>
        {copy.showcaseDays.map(function showDay(day) {
          return (
            <CalendarDay
              dayName={day.name}
              events={listEvents(day.id)}
              key={day.id}
            />
          )
        })}
      </View>

      <ApprovalCard
        changes={copy.showcaseChanges}
        description={copy.showcaseReason}
        icon={<CalendarMark />}
        onValueChange={setAnswer}
        riskLabel={copy.showcaseRisk}
        title={copy.showcaseTitle}
        value={answer}
      />

      <View style={styles.footer}>
        <CrossFade name={String(answer == 'waiting')}>
          <View style={styles.answerRoom}>
            {answer == 'waiting' && (
              <Text style={styles.hint}>{copy.showcaseHint}</Text>
            )}

            {answer != 'waiting' && (
              <Button
                entrance="none"
                label={copy.showcaseAgain}
                onPress={askAgain}
                size="sm"
                variant="ghost"
              />
            )}
          </View>
        </CrossFade>
      </View>
    </ShowcaseSheet>
  )
}

function CalendarDay({ dayName, events }: CalendarDayProps) {
  const eventTimes = events.map(function readTime(event) {
    return event.time
  })

  return (
    <View style={styles.day}>
      <Text style={styles.dayName}>{dayName}</Text>

      <CrossFade name={eventTimes.join(', ')}>
        <View style={styles.events}>
          {events.map(function showEvent(event) {
            const isDentist = event.name == copy.showcaseOldVisit.name

            return (
              <View
                key={event.time}
                style={[styles.event, isDentist && styles.dentist]}
              >
                <Text style={styles.eventTime}>{event.time}</Text>
                <Text numberOfLines={1} style={styles.eventName}>
                  {event.name}
                </Text>
              </View>
            )
          })}
        </View>
      </CrossFade>
    </View>
  )
}

function CalendarMark() {
  return (
    <Svg fill="none" height={18} viewBox="0 0 24 24" width={18}>
      <Path
        d="M6.5 5h11A2.5 2.5 0 0 1 20 7.5v10a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5v-10A2.5 2.5 0 0 1 6.5 5zM4 10h16M8.5 3v4M15.5 3v4"
        stroke={design.foreground}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.75}
      />
    </Svg>
  )
}

const styles = StyleSheet.create({
  days: {
    flexDirection: 'row',
    gap: 12,
  },
  day: {
    flex: 1,
    minHeight: 112,
    gap: 6,
  },
  dayName: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
  events: {
    gap: 6,
  },
  event: {
    height: 38,
    justifyContent: 'center',
    paddingStart: 10,
    borderStartWidth: 2,
    borderStartColor: design.border,
  },
  dentist: {
    borderStartColor: design.primaryInk,
  },
  eventTime: {
    color: design.mutedForeground,
    fontSize: 12,
    fontVariant: ['tabular-nums'],
    lineHeight: 16,
  },
  eventName: {
    color: design.foreground,
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 19,
  },
  footer: {
    marginTop: -8,
  },
  answerRoom: {
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hint: {
    color: design.mutedForeground,
    fontSize: 13,
    textAlign: 'center',
  },
})
