import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Avatar } from 'touchmade/avatar'
import { Button } from 'touchmade/button'
import { Calendar } from 'touchmade/calendar'
import type { CalendarSpan } from 'touchmade/calendar-days'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'
import { ScreenRow, ScreenRowGroup } from 'touchmade/screen-row'
import { Stepper } from 'touchmade/stepper'
import { Switch } from 'touchmade/switch'
import words from '@/copy/pricing.json'
import { pickPlace } from '@/pricing/pick-place'
import { OwnerPage } from './owner-screens'
import {
  clientName,
  firstServices,
  firstStart,
  listVisits,
  openDates,
  readDate,
  type Service,
  staff,
} from './salon'
import {
  AppPage,
  calendarLook,
  FactLine,
  PersonSign,
  Sheet,
} from './screen-parts'
import { ServicePicture } from './service-picture'
import {
  type AppScreenProps,
  doNothing,
  readBookedVisit,
  readCalendarDay,
  writePrice,
  writeShortWeekday,
} from './story'

const copy = words.owner

export function ClientCard({ onNext, onBack }: AppScreenProps) {
  const pastVisits = words.client.past.map(function readPastVisit(visit) {
    const service = pickPlace(firstServices, visit.service)

    return { ...service, date: visit.date }
  })

  return (
    <AppPage
      action={
        <View style={styles.clientPicture}>
          <Avatar entrance="none" name={clientName} size="lg" />
        </View>
      }
      footer={
        <Button entrance="none" label={copy.clientBook} onPress={onNext} />
      }
      line={words.client.profileLine}
      title={clientName}
      onBack={onBack}
    >
      <View style={styles.numbers}>
        <BigNumber
          amount={String(pastVisits.length)}
          label={copy.clientVisits}
        />
        <BigNumber
          amount={writePrice(addUpPrices(pastVisits))}
          label={copy.clientSpent}
        />
        <BigNumber amount="0" label={copy.clientMissed} />
      </View>

      <Sheet>
        <Text style={styles.line}>{copy.clientNotes}</Text>
        <Text style={styles.note}>{copy.clientNote}</Text>
      </Sheet>

      <View style={styles.history}>
        <Text style={styles.heading}>{copy.clientHistory}</Text>
        {pastVisits.slice(0, 3).map(function showPastVisit(visit) {
          return (
            <FactLine
              key={visit.date}
              label={visit.date}
              text={`${visit.name}, ${writePrice(visit.price)}`}
            />
          )
        })}
      </View>
    </AppPage>
  )
}

function BigNumber({ amount, label }: { amount: string; label: string }) {
  return (
    <View style={styles.number}>
      <Text style={styles.amount}>{amount}</Text>
      <Text style={styles.line}>{label}</Text>
    </View>
  )
}

function addUpPrices(services: readonly { price: number }[]) {
  let sum = 0

  for (const service of services) {
    sum += service.price
  }

  return sum
}

const BAR_HEIGHT = 190

export function Takings({ story, onNext }: AppScreenProps) {
  const storyVisit = readBookedVisit(story)
  let deposits = 0

  const days = openDates.map(function countDay(date) {
    const services = listVisits(date, story.services, storyVisit).map(
      function readService(visit) {
        return visit.service
      },
    )

    return {
      date,
      weekday: writeShortWeekday(new Date(date)),
      services,
      amount: addUpPrices(services),
    }
  })

  const [chosenDate, setChosenDate] = useState(readDate(story.start))

  const amounts = days.map(function readAmount(day) {
    return day.amount
  })

  const highestAmount = Math.max(...amounts)
  let weekAmount = 0

  for (const day of days) {
    weekAmount += day.amount

    for (const service of day.services) {
      deposits += service.deposit
    }
  }

  return (
    <OwnerPage
      line={copy.weekLine}
      openTab="takings"
      title={copy.takingsTitle}
      onNext={onNext}
    >
      <Text style={styles.takings}>{writePrice(weekAmount)}</Text>

      <View style={styles.bars}>
        {days.map(function showDay(day) {
          function chooseDay() {
            setChosenDate(day.date)
          }

          const isChosen = day.date == chosenDate

          return (
            <View key={day.date} style={styles.barPlace}>
              <Text style={[styles.barAmount, isChosen && styles.chosenAmount]}>
                {writePrice(day.amount)}
              </Text>
              <View
                accessibilityLabel={`${day.weekday} ${writePrice(day.amount)}`}
                role="button"
                style={[
                  styles.bar,
                  { height: (day.amount / highestAmount) * BAR_HEIGHT },
                  isChosen && styles.chosenBar,
                ]}
                onPointerUp={chooseDay}
              />
              <Text style={styles.line}>{day.weekday}</Text>
            </View>
          )
        })}
      </View>

      <Sheet>
        <FactLine label={copy.takingsDeposits} text={writePrice(deposits)} />
        <FactLine
          label={copy.takingsPaid}
          text={writePrice(weekAmount - deposits)}
        />
      </Sheet>
    </OwnerPage>
  )
}

export function Prices({ story, onStep, onNext, onBack }: AppScreenProps) {
  return (
    <AppPage
      footer={
        <Button
          entrance="none"
          label={copy.servicesAdd}
          variant="outline"
          onPress={doNothing}
        />
      }
      line={copy.servicesLine}
      title={copy.servicesTitle}
      onBack={onBack}
    >
      <View>
        {story.services.map(function showService(service, place) {
          return (
            <PriceRow
              key={service.name}
              service={service}
              onPicturePress={function openPicture() {
                onStep({ kind: 'picture opened', place })
                onNext()
              }}
              onPriceChange={function changePrice(price) {
                onStep({ kind: 'price changed', place, price })
              }}
            />
          )
        })}
      </View>
    </AppPage>
  )
}

interface PriceRowProps {
  service: Service
  onPriceChange: (price: number) => void
  onPicturePress: () => void
}

function PriceRow({ service, onPriceChange, onPicturePress }: PriceRowProps) {
  return (
    <View style={styles.priceRow}>
      <Pressable
        accessibilityLabel={copy.servicesPicture.replace(
          '{service}',
          service.name,
        )}
        accessibilityRole="button"
        onPress={onPicturePress}
      >
        <ServicePicture height={88} radius={16} service={service} width={88} />
        <View style={styles.changeSign}>
          <Icon color={design.foreground} height={15} name="edit" width={15} />
        </View>
      </Pressable>

      <View style={styles.priceWords}>
        <View style={styles.priceHead}>
          <Text numberOfLines={1} style={styles.priceName}>
            {service.name}
          </Text>
          <Text style={styles.price}>{writePrice(service.price)}</Text>
        </View>
        <Stepper
          entrance="none"
          max={999}
          min={service.deposit}
          value={service.price}
          onValueChange={onPriceChange}
        />
      </View>
    </View>
  )
}

export function OpeningHours({ onBack }: AppScreenProps) {
  const [closedDays, setClosedDays] = useState(function listClosedDays() {
    return copy.hours
      .filter(function isClosed(day) {
        return day.from == ''
      })
      .map(function readDay({ day }) {
        return day
      })
  })

  return (
    <AppPage title={copy.hoursTitle} onBack={onBack}>
      <View>
        {copy.hours.map(function showDay({ day, from, to }) {
          const isOpen = closedDays.includes(day) == false
          let hoursText = `${from} to ${to}`

          if (from == '') {
            hoursText = '09:00 to 18:00'
          }

          if (isOpen == false) {
            hoursText = copy.hoursClosed
          }

          function changeDay(isNowOpen: boolean) {
            if (isNowOpen) {
              setClosedDays(
                closedDays.filter(function isOtherDay(closedDay) {
                  return closedDay != day
                }),
              )

              return
            }

            setClosedDays([...closedDays, day])
          }

          return (
            <View key={day} style={styles.dayRow}>
              <View>
                <Text style={styles.dayName}>{day}</Text>
                <Text style={styles.line}>{hoursText}</Text>
              </View>
              <Switch
                checked={isOpen}
                entrance="none"
                label={day}
                onCheckedChange={changeDay}
              />
            </View>
          )
        })}
      </View>
    </AppPage>
  )
}

const firstDaysOff: CalendarSpan = {
  from: new Date(2027, 2, 23),
  to: new Date(2027, 2, 27),
}

export function DaysOff({ onNext, onBack }: AppScreenProps) {
  const [daysOff, setDaysOff] = useState(firstDaysOff)

  return (
    <AppPage
      footer={
        <Button entrance="none" label={copy.daysOffSave} onPress={onNext} />
      }
      line={copy.daysOffLine}
      title={copy.daysOffTitle}
      onBack={onBack}
    >
      <Calendar
        defaultMonth={readCalendarDay(firstStart)}
        entrance="none"
        mode="range"
        showToday={false}
        style={calendarLook}
        value={daysOff}
        onValueChange={setDaysOff}
      />
    </AppPage>
  )
}

export function Team({ onNext, onBack }: AppScreenProps) {
  const [canMoveVisits, setCanMoveVisits] = useState(true)
  const [canSeeTakings, setCanSeeTakings] = useState(false)

  return (
    <AppPage
      footer={
        <Button entrance="none" label={copy.teamInvite} onPress={onNext} />
      }
      line={copy.teamLine}
      title={copy.teamTitle}
      onBack={onBack}
    >
      <ScreenRowGroup>
        {staff.map(function showPerson({ name }, place) {
          return (
            <ScreenRow
              key={name}
              line={pickPlace(copy.teamRoles, place)}
              sign={<PersonSign name={name} />}
              title={name}
              onPress={doNothing}
            />
          )
        })}
      </ScreenRowGroup>

      <ScreenRowGroup title={copy.teamRights}>
        <ScreenRow
          checked={canMoveVisits}
          title={copy.teamMoves}
          onPress={function changeMoves() {
            setCanMoveVisits(canMoveVisits == false)
          }}
        />
        <ScreenRow
          checked={canSeeTakings}
          title={copy.teamSeesTakings}
          onPress={function changeTakings() {
            setCanSeeTakings(canSeeTakings == false)
          }}
        />
      </ScreenRowGroup>
    </AppPage>
  )
}

const styles = StyleSheet.create({
  clientPicture: {
    marginEnd: 10,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
    lineHeight: 21,
  },
  heading: {
    color: design.foreground,
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: -0.2,
    lineHeight: 24,
  },
  numbers: {
    flexDirection: 'row',
  },
  number: {
    flex: 1,
  },
  amount: {
    color: design.foreground,
    fontSize: 28,
    fontVariant: ['tabular-nums'],
    fontWeight: '600',
    letterSpacing: -0.9,
    lineHeight: 34,
  },
  note: {
    marginTop: -6,
    color: design.foreground,
    fontSize: 16,
    lineHeight: 23,
  },
  history: {
    gap: 10,
  },
  takings: {
    marginTop: -6,
    color: design.foreground,
    fontSize: 60,
    fontVariant: ['tabular-nums'],
    fontWeight: '600',
    letterSpacing: -2.8,
    lineHeight: 66,
  },
  bars: {
    height: BAR_HEIGHT + 54,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
  },
  barPlace: {
    flex: 1,
    alignItems: 'center',
    gap: 5,
  },
  bar: {
    alignSelf: 'stretch',
    borderRadius: 12,
    borderCurve: 'continuous',
    backgroundColor: design.secondary,
    cursor: 'pointer',
  },
  chosenBar: {
    backgroundColor: design.primary,
  },
  barAmount: {
    color: design.mutedForeground,
    fontSize: 14,
    fontVariant: ['tabular-nums'],
    lineHeight: 20,
  },
  chosenAmount: {
    color: design.foreground,
    fontWeight: '600',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: design.border,
  },
  priceWords: {
    flex: 1,
    minWidth: 0,
    gap: 8,
  },
  changeSign: {
    position: 'absolute',
    end: 6,
    bottom: 6,
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: design.background,
  },
  priceHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  priceName: {
    flexShrink: 1,
    color: design.foreground,
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: -0.2,
    lineHeight: 24,
  },
  price: {
    color: design.primaryInk,
    fontSize: 19,
    fontVariant: ['tabular-nums'],
    fontWeight: '600',
    letterSpacing: -0.4,
    lineHeight: 24,
  },
  dayRow: {
    minHeight: 67,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: design.border,
  },
  dayName: {
    color: design.foreground,
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: -0.2,
    lineHeight: 23,
  },
})
