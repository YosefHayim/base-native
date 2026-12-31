import { type ReactNode, useRef, useState } from 'react'
import { type StyleProp, View, type ViewStyle } from 'react-native'
import type { ButtonStatus } from '../../buttons/status-button/status-button'
import { useVibration } from '../../design/design-provider'
import type { SomeWords } from '../../design/language'
import { useLocale } from '../../design/locale'
import { useOwnValue } from '../../hooks/use-own-value'
import { useWords } from '../../hooks/use-words'
import type { EntrancePreset } from '../../motion/entrance/entrance'
import { writeMoney } from '../money-text'
import { useToday } from '../use-today'
import { isSameDay, writeDay } from '../valid-days'
import type { PhotoActions } from './questions'
import {
  findLineProblem,
  fitRequest,
  type RefundChoice,
  type ReturnableItem,
  type ReturnLine,
  type ReturnPhoto,
  type ReturnReason,
  type ReturnRequest,
  type ReturnShop,
  readItemAnswer,
  writeSentRequest,
} from './rules'
import { englishReturnItemsWords, type ReturnItemsWords } from './words'

export interface ReturnItemsProps extends PhotoActions {
  items: readonly ReturnableItem[]
  reasons: readonly ReturnReason[]
  // One is chosen by itself. An empty list asks nothing about money, such as
  // for a swap.
  refunds: readonly RefundChoice[]
  currency: string
  // The form waits for it, and keeps every answer when it fails.
  onSend: (request: ReturnRequest) => Promise<void>
  value?: ReturnRequest
  defaultValue?: ReturnRequest
  onValueChange?: (request: ReturnRequest) => void
  // Your app picks and sends the photos. Without onAddPhoto nobody is asked for one.
  photos?: readonly ReturnPhoto[]
  // The device decides without it.
  today?: Date
  locale?: string
  words?: SomeWords<ReturnItemsWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

// The form as it goes out. The app can already change the items and photos
// while the shop answers.
interface SentForm {
  shop: ReturnShop
  request: ReturnRequest
  photos: readonly ReturnPhoto[]
}

const EMPTY_REQUEST: ReturnRequest = { lines: [], refundId: null }
const NO_PHOTOS: readonly ReturnPhoto[] = []

// The answers of the form, what is missing and what sending does.
export function useReturnItems({
  items: passedItems,
  reasons: passedReasons,
  refunds: passedRefunds,
  currency,
  onSend,
  value,
  defaultValue = EMPTY_REQUEST,
  onValueChange,
  photos: passedPhotos = NO_PHOTOS,
  onAddPhoto,
  today,
  locale: passedLocale,
  words: passedWords,
}: ReturnItemsProps) {
  const vibrate = useVibration()
  const locale = useLocale(passedLocale)
  const words = useWords('returnItems', englishReturnItemsWords, passedWords)
  const shownDay = useToday(today)
  const [keptRequest, changeRequest] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  const [sentForm, setSentForm] = useState<SentForm | null>(null)
  const [isSent, setIsSent] = useState(false)
  const [hasFailed, setHasFailed] = useState(false)
  const [hasTriedToSend, setHasTriedToSend] = useState(false)
  // Answers of an item that was let go, in case it was a slip of the finger.
  const [letGoLines, setLetGoLines] = useState<readonly ReturnLine[]>([])
  // A second press can come before React shows the first one.
  const isBusy = useRef(false)

  const shop = sentForm?.shop ?? {
    items: passedItems,
    reasons: passedReasons,
    refunds: passedRefunds,
    today: shownDay,
  }
  const { items, reasons, refunds } = shop
  const request = sentForm?.request ?? fitRequest(keptRequest, shop)
  const photos = sentForm?.photos ?? passedPhotos
  // From the press until the shop says no.
  const isLocked = sentForm != null
  const returnableItems = items.filter(canGoBack)
  const stayingItems = items.filter(function stays(item) {
    return canGoBack(item) == false
  })

  const hasPicturePlace = items.some(function hasPicture({ picture }) {
    return picture != null
  })

  const lineProblems = request.lines.map(readProblem).filter(isProblem)
  const isRefundMissing = refunds.length > 0 && request.refundId == null
  const missingCount = lineProblems.length + Number(isRefundMissing)
  const showsMissing =
    hasTriedToSend &&
    isLocked == false &&
    request.lines.length > 0 &&
    missingCount > 0
  let missingLine = ''

  if (showsMissing) {
    missingLine = words.missing(missingCount)
  }

  let spokenLine = missingLine

  if (isSent) {
    spokenLine = words.sent
  }

  function canGoBack(item: ReturnableItem): boolean {
    return readItemAnswer(item, shop.today).kind == 'returnable'
  }

  function listPhotos(itemId: string): readonly ReturnPhoto[] {
    return photos.filter(function isOfItem(photo) {
      return photo.itemId == itemId
    })
  }

  function readProblem(line: ReturnLine) {
    if (onAddPhoto == null) {
      return findLineProblem({ line, reasons, photos: null })
    }

    return findLineProblem({ line, reasons, photos: listPhotos(line.itemId) })
  }

  function pickShownProblem(line: ReturnLine) {
    if (showsMissing) {
      return readProblem(line)
    }

    return null
  }

  function writeAmount(cents: number): string {
    return writeMoney({ cents, currency, locale })
  }

  function writePrice({ price, quantity = 1 }: ReturnableItem): string {
    if (quantity == 1) {
      return writeAmount(price)
    }

    return `${quantity} × ${writeAmount(price)}`
  }

  function describeItem(item: ReturnableItem): string | null {
    const { quantity = 1, returned = 0, returnUntil, blockedReason } = item
    const answer = readItemAnswer(item, shop.today)
    const lines: string[] = []

    if (answer.kind == 'returned') {
      return words.returned
    }

    if (answer.kind == 'blocked') {
      return blockedReason ?? null
    }

    if (returned > 0) {
      lines.push(words.partlyReturned(returned, quantity))
    }

    if (returnUntil != null) {
      lines.push(describeLastDay(returnUntil, answer.kind == 'ended'))
    }

    if (lines.length == 0) {
      return null
    }

    return lines.join('\n')
  }

  function describeLastDay(lastDay: Date, hasEnded: boolean): string {
    if (hasEnded) {
      return words.ended(writeDay(lastDay, locale))
    }

    if (shop.today != null && isSameDay(lastDay, shop.today)) {
      return words.lastDay
    }

    return words.until(writeDay(lastDay, locale))
  }

  function change(nextRequest: ReturnRequest) {
    setHasFailed(false)
    changeRequest(nextRequest)
  }

  function toggleItem(item: ReturnableItem) {
    const chosenLine = findLine(request.lines, item.id)
    const otherLines = request.lines.filter(function isOther({ itemId }) {
      return itemId != item.id
    })

    vibrate('tick')

    if (chosenLine != null) {
      setLetGoLines([chosenLine, ...letGoLines])
      change({ ...request, lines: otherLines })
      return
    }

    const freshLine: ReturnLine = {
      itemId: item.id,
      quantity: 1,
      reasonId: null,
      note: '',
    }
    const line = findLine(letGoLines, item.id) ?? freshLine

    change({ ...request, lines: [...otherLines, line] })
  }

  function changeLine(nextLine: ReturnLine) {
    const lines = request.lines.map(function changeOne(line) {
      if (line.itemId == nextLine.itemId) {
        return nextLine
      }

      return line
    })

    change({ ...request, lines })
  }

  function changeRefund(refundId: string) {
    change({ ...request, refundId })
  }

  async function send() {
    if (isBusy.current) {
      return
    }

    if (missingCount > 0) {
      vibrate('warning')
      setHasTriedToSend(true)
      return
    }

    isBusy.current = true
    setHasFailed(false)
    setSentForm({ shop, request, photos })

    try {
      await onSend(writeSentRequest(request, reasons))
      setIsSent(true)
    } catch {
      setSentForm(null)
      setHasFailed(true)
    } finally {
      isBusy.current = false
    }
  }

  return {
    words,
    today: shop.today,
    items,
    reasons,
    refunds,
    request,
    isLocked,
    isSent,
    returnableItems,
    stayingItems,
    hasPicturePlace,
    isRefundMissing: showsMissing && isRefundMissing,
    showsMissing,
    missingLine,
    spokenLine,
    sendStatus: pickButtonStatus(isLocked, hasFailed),
    findLine: function findChosenLine(itemId: string) {
      return findLine(request.lines, itemId)
    },
    listPhotos,
    pickShownProblem,
    writeAmount,
    writePrice,
    describeItem,
    toggleItem,
    changeLine,
    changeRefund,
    send,
  }
}

function findLine(
  lines: readonly ReturnLine[],
  itemId: string,
): ReturnLine | null {
  const found = lines.find(function isForItem(line) {
    return line.itemId == itemId
  })

  return found ?? null
}

function isProblem(problem: string | null): boolean {
  return problem != null
}

function pickButtonStatus(
  isSending: boolean,
  hasFailed: boolean,
): ButtonStatus {
  if (isSending) {
    return 'loading'
  }

  if (hasFailed) {
    return 'failed'
  }

  return 'idle'
}

interface ReturnItemsListProps {
  label: string
  // A screen reader counts the items of a list, and not those of a group.
  role: 'group' | 'list'
  style: StyleProp<ViewStyle>
  children: ReactNode
}

export function ReturnItemsList({
  label,
  role,
  style,
  children,
}: ReturnItemsListProps) {
  return (
    <View aria-label={label} role={role} style={style}>
      {children}
    </View>
  )
}
