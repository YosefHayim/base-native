import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { Calendar } from 'touchmade/calendar'
import { ChoiceCardGroup } from 'touchmade/choice-card'
import { ConfirmSlider } from 'touchmade/confirm-slider'
import { design } from 'touchmade/design'
import { ScreenRow, ScreenRowGroup } from 'touchmade/screen-row'
import { SuccessScreen } from 'touchmade/success-screen'
import { TimeSlots } from 'touchmade/time-slots'
import words from '@/copy/pricing.json'
import { IconPattern } from './app-icon'
import { listOfferedSlots, salonZone, staff } from './salon'
import {
  AppPage,
  calendarLook,
  FactLine,
  PAGE_WIDTH,
  PersonSign,
  phoneInsets,
  RowSign,
  Sheet,
  SheetLine,
} from './screen-parts'
import { ChosenService, ServicePicture } from './service-picture'
import {
  type AppScreenProps,
  findPerson,
  pickVisitService,
  readCalendarDay,
  writePrice,
  writePriceLater,
  writeStory,
  writeVisitDate,
  writeWeekday,
} from './story'

const copy = words.client

const SERVICE_WIDTH = 294
const SERVICE_PICTURE = { width: 150, height: 138 }

export function ChooseService({
  business,
  story,
  onStep,
  onNext,
}: AppScreenProps) {
  return (
    <View style={styles.home}>
      <View style={styles.cover}>
        <IconPattern />
        <Text style={styles.hello}>{writeStory(copy.hello, story)}</Text>
        <Text numberOfLines={2} style={styles.coverName}>
          {business.name}
        </Text>
      </View>

      <View style={styles.services}>
        <Text style={styles.question}>{copy.chooseService}</Text>

        {story.services.map(function showService(service, place) {
          return (
            <Pressable
              key={service.name}
              accessibilityRole="button"
              style={styles.service}
              onPress={function chooseService() {
                onStep({ kind: 'service chosen', place })
                onNext()
              }}
            >
              <ServicePicture
                radius={0}
                service={service}
                {...SERVICE_PICTURE}
              />
              <View style={styles.serviceWords}>
                <Text numberOfLines={2} style={styles.serviceName}>
                  {service.name}
                </Text>
                <Text style={styles.serviceLine}>
                  {copy.minutes.replace('{minutes}', String(service.minutes))}
                </Text>
                <Text style={styles.servicePrice}>
                  {writePrice(service.price)}
                </Text>
              </View>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}

export function ChooseStaff({ story, onStep, onNext, onBack }: AppScreenProps) {
  const choices = [
    ...staff.map(function readPerson({ id, name, firstFree }) {
      const weekday = writeWeekday(firstFree)

      return {
        id,
        title: name,
        description: copy.staffFree.replace('{weekday}', weekday),
        media: <PersonSign name={name} />,
      }
    }),
    {
      id: 'any',
      title: copy.anyStaff,
      description: copy.anyStaffLine,
    },
  ]

  return (
    <AppPage
      footer={<Button entrance="none" label={copy.continue} onPress={onNext} />}
      title={copy.staffTitle}
      onBack={onBack}
    >
      <ChosenService service={pickVisitService(story)} story={story} />
      <ChoiceCardGroup
        choices={choices}
        label={copy.staffTitle}
        value={story.staffId}
        onValueChange={function choosePerson(staffId: string) {
          onStep({ kind: 'person chosen', staffId })
        }}
      />
    </AppPage>
  )
}

export function ChooseTime({ story, onStep, onNext, onBack }: AppScreenProps) {
  const service = pickVisitService(story)

  return (
    <AppPage
      footer={<Button entrance="none" label={copy.continue} onPress={onNext} />}
      title={copy.timeTitle}
      onBack={onBack}
    >
      <ChosenService service={service} story={story} />
      <TimeSlots
        clock={24}
        entrance="none"
        slots={listOfferedSlots(service, story.services, null)}
        timeZone={salonZone}
        value={story.start}
        onValueChange={function chooseTime(start) {
          onStep({ kind: 'time chosen', start })
        }}
      />
    </AppPage>
  )
}

const PAYMENT_MILLISECONDS = 1100

export function ConfirmAndPay({ story, onNext, onBack }: AppScreenProps) {
  const [isPaying, setIsPaying] = useState(false)
  const service = pickVisitService(story)

  function handlePay() {
    setIsPaying(true)

    setTimeout(function finishPayment() {
      setIsPaying(false)
      onNext()
    }, PAYMENT_MILLISECONDS)
  }

  return (
    <AppPage
      footer={
        <ConfirmSlider
          busy={isPaying}
          busyLabel={copy.paying}
          confirmedLabel={copy.paid}
          entrance="none"
          label={writeStory(copy.slideToPay, story)}
          onConfirm={handlePay}
        />
      }
      title={copy.confirmTitle}
      onBack={onBack}
    >
      <ServicePicture
        height={132}
        radius={18}
        service={service}
        width={PAGE_WIDTH}
      />
      <Sheet>
        <FactLine label={copy.service} text={service.name} />
        <FactLine label={copy.with} text={findPerson(story.staffId).name} />
        <FactLine label={copy.when} text={writeVisitDate(story.start)} />
        <SheetLine />
        <FactLine label={copy.price} text={writePrice(service.price)} />
        <FactLine label={copy.payLater} text={writePriceLater(service)} />
        <FactLine
          isStrong={true}
          label={copy.payNow}
          text={writePrice(service.deposit)}
        />
      </Sheet>

      <ScreenRowGroup>
        <ScreenRow
          sign={<RowSign icon="card" />}
          title={copy.privateCard}
          value="4242"
          onPress={onNext}
        />
      </ScreenRowGroup>
    </AppPage>
  )
}

export function Booked({ story, onNext }: AppScreenProps) {
  const service = pickVisitService(story)

  return (
    <SuccessScreen
      facts={[
        { label: copy.service, value: service.name },
        { label: copy.when, value: writeVisitDate(story.start) },
        { label: copy.deposit, value: writeStory(copy.depositPaid, story) },
      ]}
      insets={phoneInsets}
      line={writeStory(copy.bookedLine, story)}
      picture={
        <ServicePicture
          height={176}
          radius={28}
          service={service}
          width={220}
        />
      }
      title={writeStory(copy.bookedTitle, story)}
      words={{ more: copy.toCalendar }}
      onDone={onNext}
      onMore={onNext}
    />
  )
}

export function AddToCalendar({ story, onNext, onBack }: AppScreenProps) {
  const visitDay = readCalendarDay(story.start)

  return (
    <AppPage
      footer={
        <Button entrance="none" label={copy.calendarAdd} onPress={onNext} />
      }
      title={copy.calendarTitle}
      onBack={onBack}
    >
      <Calendar
        defaultMonth={visitDay}
        entrance="none"
        showToday={false}
        style={calendarLook}
        value={visitDay}
      />
      <ScreenRowGroup>
        <ScreenRow
          sign={<RowSign icon="bell" />}
          title={copy.calendarAlert}
          value={copy.calendarAlertTime}
        />
      </ScreenRowGroup>
    </AppPage>
  )
}

const WHITE = '#ffffff'
const OWN_COLOR = 'var(--yours)'

const styles = StyleSheet.create({
  home: {
    flex: 1,
  },
  cover: {
    height: 176,
    justifyContent: 'flex-end',
    overflow: 'hidden',
    padding: 22,
    backgroundColor: OWN_COLOR,
  },
  hello: {
    color: WHITE,
    fontSize: 17,
    lineHeight: 24,
  },
  coverName: {
    marginTop: 2,
    color: WHITE,
    fontSize: 34,
    fontWeight: '600',
    letterSpacing: -1.1,
    lineHeight: 38,
  },
  services: {
    gap: 12,
    paddingHorizontal: 18,
    paddingTop: 24,
  },
  question: {
    color: design.foreground,
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: -0.3,
    lineHeight: 24,
  },
  service: {
    width: SERVICE_WIDTH,
    flexDirection: 'row',
    overflow: 'hidden',
    borderRadius: 20,
    borderCurve: 'continuous',
    backgroundColor: design.accent,
  },
  serviceWords: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
    gap: 1,
    paddingHorizontal: 16,
  },
  serviceName: {
    color: design.foreground,
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: -0.2,
    lineHeight: 23,
  },
  serviceLine: {
    color: design.mutedForeground,
    fontSize: 15,
    lineHeight: 21,
  },
  servicePrice: {
    marginTop: 7,
    color: design.primaryInk,
    fontSize: 19,
    fontVariant: ['tabular-nums'],
    fontWeight: '600',
  },
})
