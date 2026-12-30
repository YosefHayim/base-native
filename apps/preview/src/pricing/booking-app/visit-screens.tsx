import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { ChipGroup } from 'touchmade/chip-group'
import {
  type ConversationMessage,
  ConversationScreen,
  type WrittenMessage,
} from 'touchmade/conversation-screen'
import { design } from 'touchmade/design'
import { ProblemScreen } from 'touchmade/problem-screen'
import { RatingStars } from 'touchmade/rating-stars'
import { ScreenRow, ScreenRowGroup } from 'touchmade/screen-row'
import { Textarea } from 'touchmade/textarea'
import { TimeSlots } from 'touchmade/time-slots'
import words from '@/copy/pricing.json'
import { exampleApp } from '@/docs/example-apps/example-app'
import { IconPattern } from './app-icon'
import { listOfferedSlots, salonZone } from './salon'
import {
  AppPage,
  FactLine,
  PAGE_WIDTH,
  phoneInsets,
  RowSign,
  Sheet,
} from './screen-parts'
import { ChosenService, ServicePicture } from './service-picture'
import { Notice } from './start-screens'
import {
  type AppScreenProps,
  doNothing,
  findPerson,
  pickVisitService,
  readBookedVisit,
  type Story,
  writeDayBefore,
  writeStory,
  writeTime,
  writeVisitDate,
  writeWeekday,
} from './story'

const copy = words.client

// The locked phone, one day before the visit.
export function Reminder({ business, story, onNext }: AppScreenProps) {
  return (
    <View style={styles.lockScreen}>
      <IconPattern />
      <Text style={styles.lockDate}>{writeDayBefore(story.start)}</Text>
      <Text style={styles.lockTime}>{copy.lockTime}</Text>

      <View style={styles.lockNotice}>
        <Notice
          business={business}
          line={writeStory(copy.reminderLine, story)}
          title={writeStory(copy.reminderTitle, story)}
        />
        <View style={styles.pair}>
          <Button
            entrance="none"
            label={copy.reminderNo}
            style={styles.half}
            variant="secondary"
            onPress={onNext}
          />
          <Button
            entrance="none"
            label={copy.reminderYes}
            style={styles.wide}
            variant="secondary"
            onPress={onNext}
          />
        </View>
      </View>
    </View>
  )
}

export function YourVisit({ business, story, onNext, onBack }: AppScreenProps) {
  return (
    <AppPage
      footer={
        <View style={styles.pair}>
          <Button
            entrance="none"
            label={copy.cancel}
            style={styles.half}
            variant="outline"
            onPress={doNothing}
          />
          <Button
            entrance="none"
            label={copy.move}
            style={styles.half}
            onPress={onNext}
          />
        </View>
      }
      line={writeStory(copy.freeUntil, story)}
      title={copy.visitTitle}
      onBack={onBack}
    >
      <View style={styles.visitPlate}>
        <ServicePicture
          height={138}
          radius={0}
          service={pickVisitService(story)}
          width={PAGE_WIDTH}
        />
        <View style={styles.visitWords}>
          <View style={styles.visitWhen}>
            <Text style={styles.visitDay}>{writeWeekday(story.start)}</Text>
            <Text style={styles.visitTime}>{writeTime(story.start)}</Text>
          </View>
          <Text numberOfLines={1} style={styles.visitLine}>
            {writeStory(copy.reviewLine, story)}
          </Text>
        </View>
      </View>

      <ScreenRowGroup>
        <ScreenRow
          line={copy.visitAddress}
          sign={<RowSign icon="map" />}
          title={copy.visitDirections}
          onPress={doNothing}
        />
        <ScreenRow
          line={business.name}
          sign={<RowSign icon="chat" />}
          title={copy.visitChat}
          onPress={doNothing}
        />
      </ScreenRowGroup>
    </AppPage>
  )
}

export function MoveVisit({ story, onStep, onNext, onBack }: AppScreenProps) {
  const [newStart, setNewStart] = useState<Date | null>(null)
  const service = pickVisitService(story)
  const storyVisit = readBookedVisit(story)

  function handleMove() {
    if (newStart != null) {
      onStep({ kind: 'time chosen', start: newStart })
    }

    onNext()
  }

  return (
    <AppPage
      footer={
        <Button
          disabled={newStart == null}
          entrance="none"
          label={copy.moveSave}
          onPress={handleMove}
        />
      }
      title={copy.moveTitle}
      onBack={onBack}
    >
      <Sheet>
        <ChosenService service={service} story={story} />
        <FactLine label={copy.moveFrom} text={writeVisitDate(story.start)} />
      </Sheet>
      <TimeSlots
        clock={24}
        entrance="none"
        slots={listOfferedSlots(service, story.services, storyVisit)}
        timeZone={salonZone}
        value={newStart}
        onValueChange={setNewStart}
      />
    </AppPage>
  )
}

const ANSWER_MILLISECONDS = 2600

function listFirstMessages(story: Story): ConversationMessage[] {
  return copy.chat.map(function readMessage({ id, text, time, mine }) {
    const message = {
      id,
      text: writeStory(text, story),
      time,
      mine,
      day: copy.chatDay,
    }

    if (mine) {
      return { ...message, status: 'read' }
    }

    return message
  })
}

export function Chat({ business, story, onBack }: AppScreenProps) {
  const [messages, setMessages] = useState(function startChat() {
    return listFirstMessages(story)
  })

  const { name: staffName } = findPerson(story.staffId)
  const lastMessage = messages.at(-1)
  const isWaiting = messages.length > copy.chat.length && lastMessage?.mine

  useEffect(
    function answerNewMessage() {
      if (isWaiting != true) {
        return
      }

      const answerTimer = setTimeout(function answer() {
        setMessages(function addAnswer(written) {
          return [...written, writeMessage(written.length, copy.chatAnswer)]
        })
      }, ANSWER_MILLISECONDS)

      return function stopAnswering() {
        clearTimeout(answerTimer)
      }
    },
    [isWaiting],
  )

  function handleSend({ text }: WrittenMessage) {
    const newMessage = writeMessage(messages.length, text)

    setMessages([...messages, { ...newMessage, mine: true, status: 'read' }])
  }

  let typingNames: string[] = []

  if (isWaiting) {
    typingNames = [staffName]
  }

  return (
    <ConversationScreen
      conversationId="salon"
      insets={phoneInsets}
      messages={messages}
      person={{ name: staffName, line: business.name, presence: 'online' }}
      typingNames={typingNames}
      onBack={onBack}
      onSend={handleSend}
    />
  )
}

function writeMessage(place: number, text: string): ConversationMessage {
  return { id: String(place), text, time: '10:07', day: copy.chatDay }
}

export function Review({ story, onNext, onBack }: AppScreenProps) {
  const [stars, setStars] = useState(5)

  return (
    <AppPage
      footer={
        <Button entrance="none" label={copy.reviewSend} onPress={onNext} />
      }
      title={copy.reviewTitle}
      onBack={onBack}
    >
      <ChosenService service={pickVisitService(story)} story={story} />
      <RatingStars
        color={design.primaryInk}
        entrance="none"
        size="lg"
        value={stars}
        onValueChange={setStars}
      />
      <ChipGroup
        chips={copy.reviewTags.map(function makeChip(tag) {
          return { value: tag, label: tag }
        })}
        defaultValue={copy.reviewTags.slice(0, 2)}
        entrance="none"
        label={copy.reviewTitle}
        showLabel={false}
        type="multiple"
      />
      <Textarea
        defaultValue={copy.reviewWritten}
        entrance="none"
        label={writeStory(copy.reviewLabel, story)}
      />
      <Sheet>
        <FactLine label={copy.with} text={findPerson(story.staffId).name} />
        <FactLine label={copy.when} text={writeVisitDate(story.start)} />
      </Sheet>
    </AppPage>
  )
}

export function Offline({ onNext }: AppScreenProps) {
  return (
    <ProblemScreen
      insets={phoneInsets}
      kind="offline"
      onDone={onNext}
      onRetry={exampleApp.saysYes}
    />
  )
}

const WHITE = '#ffffff'
const OWN_COLOR = 'var(--yours)'

const styles = StyleSheet.create({
  lockScreen: {
    flex: 1,
    alignItems: 'center',
    overflow: 'hidden',
    paddingTop: 84,
    backgroundColor: OWN_COLOR,
  },
  lockDate: {
    color: WHITE,
    fontSize: 18,
    fontWeight: '500',
    lineHeight: 24,
  },
  lockTime: {
    color: WHITE,
    fontSize: 88,
    fontVariant: ['tabular-nums'],
    fontWeight: '600',
    letterSpacing: -3.5,
    lineHeight: 98,
  },
  lockNotice: {
    width: '100%',
    gap: 10,
    marginTop: 'auto',
    paddingHorizontal: 12,
    paddingBottom: 56,
  },
  pair: {
    flexDirection: 'row',
    gap: 10,
  },
  half: {
    flex: 1,
  },
  wide: {
    flex: 1.7,
  },
  visitPlate: {
    overflow: 'hidden',
    borderRadius: 22,
    borderCurve: 'continuous',
    backgroundColor: OWN_COLOR,
  },
  visitWords: {
    gap: 2,
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  visitWhen: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  visitDay: {
    color: WHITE,
    fontSize: 24,
    fontWeight: '600',
    letterSpacing: -0.6,
    lineHeight: 32,
  },
  visitTime: {
    color: WHITE,
    fontSize: 32,
    fontVariant: ['tabular-nums'],
    fontWeight: '600',
    letterSpacing: -1.1,
    lineHeight: 38,
  },
  visitLine: {
    color: WHITE,
    fontSize: 16,
    fontWeight: '500',
    lineHeight: 22,
  },
})
