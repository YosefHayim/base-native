import { useRef, useState } from 'react'
import {
  Linking,
  Platform,
  type StyleProp,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import { type ButtonStatus, StatusButton } from '../buttons/status-button'
import type { ColorToken } from '../design/design'
import type { SomeWords } from '../design/language'
import { useWords } from '../hooks/use-words'
import { Icon } from '../icons/icon'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import {
  type CalendarChoice,
  listShownCalendars,
  type ShownCalendar,
} from './add-to-calendar-choices'
import {
  canBeSaved,
  type EventForCalendar,
  writeCalendarFile,
  writeFileName,
} from './add-to-calendar-file'
import { writeCalendarLink } from './add-to-calendar-links'
import { CalendarMenu } from './add-to-calendar-menu'
import { canOpenFile, openCalendarFile } from './add-to-calendar-open'
import {
  type AddToCalendarWords,
  englishAddToCalendarWords,
} from './add-to-calendar-words'

export type { CalendarChoice } from './add-to-calendar-choices'
export type { EventForCalendar } from './add-to-calendar-file'
export { writeCalendarFile } from './add-to-calendar-file'
export { writeCalendarLink } from './add-to-calendar-links'

export type AddToCalendarVariant = 'primary' | 'secondary' | 'outline' | 'ghost'
export type AddToCalendarSize = 'sm' | 'md' | 'lg'

// Return true only when the phone says that the event was saved. An iPhone
// knows it and Android doesn't.
export type AddToPhone = (
  event: EventForCalendar,
) => unknown | Promise<boolean | undefined>

interface AddToCalendarProps {
  event: EventForCalendar
  calendars?: readonly CalendarChoice[]
  // Opens the calendar of the phone, for example with expo-calendar.
  onAddToPhone?: AddToPhone
  // The file of writeCalendarFile on your own server.
  fileUrl?: string
  variant?: AddToCalendarVariant
  size?: AddToCalendarSize
  disabled?: boolean
  words?: SomeWords<AddToCalendarWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

const USUAL_CALENDARS: readonly CalendarChoice[] = [
  'apple',
  'google',
  'outlook',
]

export function AddToCalendar({
  event,
  calendars = USUAL_CALENDARS,
  onAddToPhone,
  fileUrl,
  variant = 'outline',
  size = 'md',
  disabled = false,
  words: passedWords,
  style,
  entrance,
}: AddToCalendarProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [status, setStatus] = useState<ButtonStatus>('idle')
  const [failedName, setFailedName] = useState('')
  const [savedEvent, setSavedEvent] = useState<string | null>(null)
  const button = useRef<ViewInstance>(null)

  const words = useWords(
    'addToCalendar',
    englishAddToCalendarWords,
    passedWords,
  )

  const shownCalendars = listShownCalendars({
    choices: calendars,
    system: Platform.OS,
    isHandledByApp: onAddToPhone != null,
    canOpenFile: canOpenFile(fileUrl),
    words,
  })
  const [onlyCalendar] = shownCalendars
  const hasTime = canBeSaved(event)

  // A booking that moved has to be saved again.
  const isSaved = savedEvent == nameSavedEvent(event)

  async function openCalendar({ choice, way }: ShownCalendar) {
    if (way == 'app') {
      return onAddToPhone?.(event)
    }

    if (way == 'page' && choice != 'apple' && choice != 'other') {
      return Linking.openURL(writeCalendarLink(choice, event))
    }

    return openCalendarFile({
      text: writeCalendarFile(event),
      name: writeFileName(event),
      url: fileUrl,
    })
  }

  async function handleChoose(calendar: ShownCalendar) {
    setStatus('loading')

    try {
      const answer = await openCalendar(calendar)

      setStatus('idle')

      // An opened page or file doesn't tell whether anybody saved the event.
      if (calendar.way == 'app' && answer === true) {
        setSavedEvent(nameSavedEvent(event))
      }
    } catch (error) {
      console.error({ error })
      setFailedName(calendar.name)
      setStatus('failed')
    }
  }

  function handlePress() {
    if (shownCalendars.length == 1 && onlyCalendar != null) {
      handleChoose(onlyCalendar)
      return
    }

    setIsOpen(isOpen == false)
  }

  function handleClose() {
    setIsOpen(false)
  }

  if (onlyCalendar == null) {
    return null
  }

  return (
    <Entrance preset={entrance} style={style}>
      <View ref={button} collapsable={false}>
        <StatusButton
          disabled={disabled || hasTime == false}
          entrance="none"
          failedReason={words.didNotOpen(failedName)}
          icon={
            <Icon
              color={pickIconColor(variant)}
              height={18}
              name={pickIconName(isSaved)}
              width={18}
            />
          }
          label={pickLabel(isSaved, words)}
          size={size}
          status={status}
          variant={variant}
          onPress={handlePress}
          onStatusChange={setStatus}
          {...(hasTime == false && { disabledReason: words.noTime })}
        />
      </View>

      <CalendarMenu
        anchorRef={button}
        calendars={shownCalendars}
        isOpen={isOpen}
        label={words.addToCalendar}
        onChoose={handleChoose}
        onClose={handleClose}
      />
    </Entrance>
  )
}

function nameSavedEvent({ id, from, to }: EventForCalendar): string {
  return [id, from.getTime(), to.getTime()].join(' ')
}

function pickLabel(isSaved: boolean, words: AddToCalendarWords): string {
  if (isSaved) {
    return words.added
  }

  return words.addToCalendar
}

function pickIconName(isSaved: boolean) {
  if (isSaved) {
    return 'check'
  }

  return 'calendar'
}

function pickIconColor(variant: AddToCalendarVariant): ColorToken {
  switch (variant) {
    case 'primary':
      return 'primaryForeground'

    case 'secondary':
      return 'secondaryForeground'

    case 'outline':
    case 'ghost':
      return 'foreground'
  }
}
