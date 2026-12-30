import { useRef, useState } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import { type ButtonStatus, StatusButton } from '../buttons/status-button'
import type { Design } from '../design/design'
import {
  prepareStyles,
  useStyles,
  useVibration,
} from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { useLocale } from '../design/locale'
import { Announcement } from '../device/announcement'
import { useOwnValue } from '../hooks/use-own-value'
import { useWords } from '../hooks/use-words'
import { CrossFade } from '../motion/cross-fade'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { writeMoney } from './money-text'
import {
  BOX_SIDE,
  CARD_PADDING,
  ItemCard,
  ItemWords,
  ROW_GAP,
} from './return-items-item'
import {
  ItemQuestions,
  type PhotoActions,
  Problem,
} from './return-items-questions'
import { RefundPart } from './return-items-refund'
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
} from './return-items-rules'
import { SentLine } from './return-items-sent'
import {
  englishReturnItemsWords,
  type ReturnItemsWords,
} from './return-items-words'
import { useToday } from './use-today'
import { isSameDay, writeDay } from './valid-days'

export type {
  RefundChoice,
  ReturnableItem,
  ReturnLine,
  ReturnPhoto,
  ReturnReason,
  ReturnRequest,
} from './return-items-rules'

interface ReturnItemsProps extends PhotoActions {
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

export function ReturnItems({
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
  onRemovePhoto,
  onRetryPhoto,
  today,
  locale: passedLocale,
  words: passedWords,
  style,
  entrance,
}: ReturnItemsProps) {
  const styles = useStyles(createStyles)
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

  return (
    <Entrance preset={entrance} style={[styles.whole, style]}>
      <View style={styles.parts}>
        {returnableItems.length == 0 && (
          <Text style={styles.quiet}>{words.empty}</Text>
        )}

        {returnableItems.length > 0 && (
          <View style={styles.part}>
            <Text style={styles.title}>{words.pickItems}</Text>

            <View
              aria-label={words.pickItems}
              role="group"
              style={styles.cards}
            >
              {returnableItems.map(function showItem(item) {
                const line = findLine(request.lines, item.id)
                const answer = readItemAnswer(item, shop.today)

                return (
                  <ItemCard
                    hasPicturePlace={hasPicturePlace}
                    isChosen={line != null}
                    isDisabled={isLocked}
                    item={item}
                    key={item.id}
                    line={describeItem(item)}
                    price={writePrice(item)}
                    onPress={function toggle() {
                      toggleItem(item)
                    }}
                  >
                    {line != null && answer.kind == 'returnable' && (
                      <ItemQuestions
                        isDisabled={isLocked}
                        line={line}
                        most={answer.most}
                        photos={listPhotos(item.id)}
                        problem={pickShownProblem(line)}
                        reasons={reasons}
                        words={words}
                        onAddPhoto={onAddPhoto}
                        onLineChange={changeLine}
                        onRemovePhoto={onRemovePhoto}
                        onRetryPhoto={onRetryPhoto}
                      />
                    )}
                  </ItemCard>
                )
              })}
            </View>
          </View>
        )}

        {stayingItems.length > 0 && (
          <View style={styles.part}>
            <Text style={styles.smallTitle}>{words.staysTitle}</Text>

            <View
              aria-label={words.staysTitle}
              role="list"
              style={styles.cards}
            >
              {stayingItems.map(function showStayingItem(item) {
                return (
                  <View key={item.id} role="listitem" style={styles.staying}>
                    <ItemWords
                      hasPicturePlace={hasPicturePlace}
                      item={item}
                      line={describeItem(item)}
                      price={writePrice(item)}
                    />
                  </View>
                )
              })}
            </View>
          </View>
        )}

        {request.lines.length > 0 && refunds.length > 0 && (
          <RefundPart
            isDisabled={isLocked}
            isMissing={showsMissing && isRefundMissing}
            items={items}
            refunds={refunds}
            request={request}
            words={words}
            writeAmount={writeAmount}
            onRefundChange={changeRefund}
          />
        )}

        {returnableItems.length > 0 && (
          <View style={styles.send}>
            {showsMissing && <Problem line={missingLine} />}
            {/* The answers stay where they are, so nothing jumps away. */}
            <CrossFade name={String(isSent)}>
              {isSent && <SentLine line={words.sent} />}
              {isSent == false && (
                <StatusButton
                  disabled={request.lines.length == 0}
                  disabledReason={words.pickFirst}
                  entrance="none"
                  failedReason={words.failed}
                  label={words.sendRequest}
                  status={pickButtonStatus(isLocked, hasFailed)}
                  onPress={send}
                />
              )}
            </CrossFade>
          </View>
        )}

        <Announcement words={spokenLine} />
      </View>
    </Entrance>
  )
}

const EMPTY_REQUEST: ReturnRequest = { lines: [], refundId: null }
const NO_PHOTOS: readonly ReturnPhoto[] = []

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

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    whole: {
      alignSelf: 'stretch',
    },
    parts: {
      gap: 26,
    },
    part: {
      gap: 10,
    },
    title: {
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
      letterSpacing: -0.2,
      lineHeight: 24,
    },
    smallTitle: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: 20,
    },
    cards: {
      gap: 10,
    },
    staying: {
      flexDirection: 'row',
      gap: ROW_GAP,
      // Its picture and title stand below the ones in the cards.
      paddingStart: 1 + CARD_PADDING + BOX_SIDE + ROW_GAP,
      paddingEnd: 1 + CARD_PADDING,
      paddingVertical: 6,
    },
    send: {
      gap: 10,
    },
    quiet: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: 20,
    },
  })

  return styles
}

prepareStyles(createStyles)
