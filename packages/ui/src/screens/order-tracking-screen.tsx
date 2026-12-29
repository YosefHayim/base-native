import type { ReactNode } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { CopyButton } from '../buttons/copy-button'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Announcement } from '../device/announcement'
import type { CopyForApp } from '../device/copy-text'
import { Skeleton } from '../feedback/skeleton'
import { type ScreenAnswer, useScreenSend } from '../hooks/use-screen-send'
import { useWords } from '../hooks/use-words'
import { Icon, type IconName } from '../icons/icon'
import { parcelScene } from '../illustrations/illustration-parcel'
import { Timeline } from '../lists-and-tables/timeline'
import { CrossFade } from '../motion/cross-fade'
import { Avatar } from '../people/avatar'
import type { DrawnPerson } from '../people/people-description'
import { Text } from '../words-and-labels/text'
import {
  LoadFailed,
  type OrderScreenStatus,
  ProblemLine,
} from './order-screen-parts'
import { OrderRoad } from './order-tracking-road'
import {
  englishOrderTrackingScreenWords,
  type OrderTrackingWords,
} from './order-tracking-screen-words'
import {
  findCurrentPlace,
  isDelivered,
  listTrackingMoments,
  readRoadShare,
  type TrackingStop,
} from './order-tracking-stops'
import { ScreenButton } from './screen-button'
import { ScreenFrame } from './screen-frame'
import type { ScreenInsets } from './screen-insets'
import { ScreenRow, ScreenRowGroup } from './screen-row'

export type { OrderTrackingWords } from './order-tracking-screen-words'
export type { TrackingStop } from './order-tracking-stops'

export interface OrderArrival {
  // Large, such as Thursday, 14 January.
  title: string
  // The hours, or how many stops are before yours.
  line?: string
  // The date that was promised before it changed.
  before?: string
  // Why it changed, in one honest sentence.
  reason?: string
}

export interface OrderAttention {
  title: string
  line?: string
  actionLabel: string
  onPress: () => void
}

export interface OrderCourier {
  name: string
  line?: string
  picture?: ReactNode
  // How their drawn face looks, as in Avatar.
  person?: Partial<DrawnPerson> | undefined
}

export interface TrackedThing {
  id: string
  title: string
  line?: string
  picture?: ReactNode
}

export interface DeliveryProof {
  // Where it stands now, such as the photo of the courier.
  picture: ReactNode
  line: string
}

// A row that leads to a screen of your app. Without onPress it only tells
// something, such as from when on things can go back.
export interface OrderLink {
  title: string
  line?: string
  onPress?: () => void
}

interface OrderTrackingScreenProps {
  orderNumber: string
  arrival: OrderArrival
  // From the first to the door. The last one means it is delivered.
  stops: readonly TrackingStop[]
  currentStopId: string
  status?: OrderScreenStatus
  // Something only the person can solve, such as nobody was home.
  attention?: OrderAttention | undefined
  courier?: OrderCourier | undefined
  onCall?: (() => void) | undefined
  onMessage?: (() => void) | undefined
  // The map of your app, with the van on it.
  map?: ReactNode
  proof?: DeliveryProof | undefined
  things?: readonly TrackedThing[]
  // They stand below the things.
  receipt?: OrderLink | undefined
  returns?: OrderLink | undefined
  // Already written, such as 14:05.
  updatedAt?: string | undefined
  onRefresh?: (() => ScreenAnswer | Promise<ScreenAnswer>) | undefined
  onRetry?: (() => ScreenAnswer | Promise<ScreenAnswer>) | undefined
  onHelp?: (() => void) | undefined
  // A phone has no clipboard without a package, so the app copies.
  onCopy?: CopyForApp | undefined
  onBack?: (() => void) | undefined
  words?: Partial<OrderTrackingWords> | undefined
  insets?: ScreenInsets | undefined
  style?: StyleProp<ViewStyle>
}

const NO_THINGS: readonly TrackedThing[] = []

export function OrderTrackingScreen({
  orderNumber,
  arrival,
  stops,
  currentStopId,
  status = 'ready',
  attention,
  courier,
  onCall,
  onMessage,
  map,
  proof,
  things = NO_THINGS,
  receipt,
  returns,
  updatedAt,
  onRefresh,
  onRetry,
  onHelp,
  onCopy,
  onBack,
  words: passedWords,
  insets,
  style,
}: OrderTrackingScreenProps) {
  const words = useWords(
    'orderTrackingScreen',
    englishOrderTrackingScreenWords,
    passedWords,
  )
  const looks = useLooks(describeLooks)
  const { isSending, problem, send } = useScreenSend(words.refreshFailed)
  const frame = { backLabel: words.back, insets, onBack, style }

  if (status == 'loading') {
    return (
      <ScreenFrame {...frame}>
        <LoadingOrder label={words.parcelLoading} />
      </ScreenFrame>
    )
  }

  if (status == 'failed') {
    return (
      <LoadFailed
        {...frame}
        scene={parcelScene}
        words={words}
        onRetry={onRetry}
      />
    )
  }

  const trackedStops = { stops, currentStopId }
  const wasDelivered = isDelivered(trackedStops)
  const currentPlace = findCurrentPlace(trackedStops)
  const currentStop = stops.find(function isCurrent(stop) {
    return stop.id == currentStopId
  })
  const stopIds = stops.map(function readId(stop) {
    return stop.id
  })
  let arrivesWord = words.arrives
  let sign: IconName = currentStop?.sign ?? 'car'

  // It doesn't arrive before somebody decides what happens to it.
  if (attention != null) {
    arrivesWord = words.waits
  }

  if (wasDelivered) {
    arrivesWord = words.arrived
    sign = currentStop?.sign ?? 'home'
  }

  return (
    <ScreenFrame
      {...frame}
      action={
        <FreshLine
          isOffline={status == 'offline'}
          isRefreshing={isSending}
          updatedAt={updatedAt}
          words={words}
          onRefresh={
            onRefresh &&
            function lookAgain() {
              send(onRefresh)
            }
          }
        />
      }
      footer={
        onHelp != null && (
          <ScreenButton label={words.help} variant="outline" onPress={onHelp} />
        )
      }
    >
      {problem != null && <ProblemLine message={problem.message} />}

      <Arrival arrival={arrival} arrivesWord={arrivesWord} words={words} />

      {attention != null && <Attention attention={attention} />}

      {currentPlace == null && (
        <Text style={looks.nowTitle}>{words.placeUnknown}</Text>
      )}

      {currentStop != null && currentPlace != null && (
        <View style={looks.way}>
          <OrderRoad
            isDelivered={wasDelivered}
            label={words.place
              .replace('{stop}', currentStop.title)
              .replace('{number}', String(currentPlace + 1))
              .replace('{count}', String(stops.length))}
            share={readRoadShare(trackedStops)}
            sign={sign}
            stopIds={stopIds}
          />

          <CrossFade name={currentStop.id}>
            <View style={looks.now}>
              <Text style={looks.nowTitle}>{currentStop.title}</Text>
              <Text style={looks.quiet}>
                {words.stopCount
                  .replace('{number}', String(currentPlace + 1))
                  .replace('{count}', String(stops.length))}
              </Text>
            </View>
          </CrossFade>
        </View>
      )}

      {proof != null && (
        <View style={looks.proof}>
          <View style={looks.proofPicture}>{proof.picture}</View>
          <Text style={looks.quiet}>{proof.line}</Text>
        </View>
      )}

      {map != null && map != false && <View style={looks.map}>{map}</View>}

      {courier != null && (
        <Courier
          courier={courier}
          words={words}
          onCall={onCall}
          onMessage={onMessage}
        />
      )}

      {currentPlace != null && (
        <View style={looks.part}>
          <Text accessibilityRole="header" style={looks.partTitle}>
            {words.history}
          </Text>
          <Timeline
            entrance="none"
            moments={listTrackingMoments(trackedStops)}
            style={looks.history}
          />
        </View>
      )}

      <View style={looks.part}>
        <View style={looks.orderLine}>
          <Text accessibilityRole="header" style={looks.partTitle}>
            {words.order.replace('{number}', orderNumber)}
          </Text>
          <CopyButton
            words={{ copied: words.copied }}
            entrance="none"
            label={words.copyOrderNumber}
            size="sm"
            style={looks.copy}
            text={orderNumber}
            variant="icon"
            {...(onCopy != null && { onCopy })}
          />
        </View>

        {things.map(function showThing(thing) {
          return <Thing key={thing.id} thing={thing} />
        })}
      </View>

      {(receipt != null || returns != null) && (
        <ScreenRowGroup>
          {receipt != null && <LinkRow link={receipt} sign="receipt" />}
          {returns != null && <LinkRow link={returns} sign="undo" />}
        </ScreenRowGroup>
      )}

      <Announcement
        words={`${arrivesWord} ${arrival.title}. ${currentStop?.title ?? ''}`}
      />
    </ScreenFrame>
  )
}

interface LinkRowProps {
  link: OrderLink
  sign: IconName
}

function LinkRow({ link, sign }: LinkRowProps) {
  const design = useDesign()

  return (
    <ScreenRow
      {...link}
      sign={
        <Icon color={design.foreground} height={22} name={sign} width={22} />
      }
    />
  )
}

interface ArrivalProps {
  arrival: OrderArrival
  arrivesWord: string
  words: OrderTrackingWords
}

// The one thing everybody wants to know. When it changes, the old date stays
// visible, so nobody has to remember what was promised.
function Arrival({ arrival, arrivesWord, words }: ArrivalProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)
  const { title, line, before, reason } = arrival

  return (
    <View style={looks.arrival}>
      <View style={looks.arrivesLine}>
        <Text style={looks.arrivesWord}>{arrivesWord}</Text>
        {before != null && (
          <Text
            accessibilityLabel={words.before.replace('{date}', before)}
            style={looks.before}
          >
            {before}
          </Text>
        )}
      </View>

      <CrossFade name={title}>
        <Text accessibilityRole="header" style={looks.title}>
          {title}
        </Text>
      </CrossFade>

      {line != null && <Text style={looks.arrivalLine}>{line}</Text>}

      {reason != null && (
        <View style={looks.reason}>
          <Icon color={design.foreground} height={16} name="info" width={16} />
          <Text style={looks.reasonWords}>{reason}</Text>
        </View>
      )}
    </View>
  )
}

interface FreshLineProps {
  isOffline: boolean
  isRefreshing: boolean
  updatedAt: string | undefined
  words: OrderTrackingWords
  onRefresh: (() => void) | undefined
}

function FreshLine({
  isOffline,
  isRefreshing,
  updatedAt,
  words,
  onRefresh,
}: FreshLineProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)
  let freshWords = ''

  if (updatedAt != null) {
    freshWords = words.updated.replace('{time}', updatedAt)
  }

  if (isOffline) {
    freshWords = words.offline
  }

  if (isOffline && updatedAt != null) {
    freshWords = words.offlineSince.replace('{time}', updatedAt)
  }

  function pickLook({ pressed }: PressableStateCallbackType) {
    return [looks.refresh, (pressed || isRefreshing) && looks.pressed]
  }

  return (
    <View style={[looks.fresh, isOffline && looks.freshAlone]}>
      <Text style={looks.freshWords}>{freshWords}</Text>
      {onRefresh != null && isOffline == false && (
        <Pressable
          accessibilityLabel={words.refresh}
          accessibilityRole="button"
          accessibilityState={{ busy: isRefreshing }}
          style={pickLook}
          onPress={onRefresh}
        >
          <Icon
            color={design.foreground}
            height={20}
            name="refresh"
            width={20}
          />
        </Pressable>
      )}
    </View>
  )
}

function Attention({ attention }: { attention: OrderAttention }) {
  const looks = useLooks(describeLooks)
  const { title, line, actionLabel, onPress } = attention

  return (
    <View role="alert" style={looks.attention}>
      <View style={looks.attentionWords}>
        <Text style={looks.nowTitle}>{title}</Text>
        {line != null && <Text style={looks.quiet}>{line}</Text>}
      </View>
      <ScreenButton label={actionLabel} onPress={onPress} />
    </View>
  )
}

interface CourierProps {
  courier: OrderCourier
  words: OrderTrackingWords
  onCall: (() => void) | undefined
  onMessage: (() => void) | undefined
}

function Courier({ courier, words, onCall, onMessage }: CourierProps) {
  const looks = useLooks(describeLooks)
  const { name, line, picture, person } = courier

  return (
    <View style={looks.courier}>
      {picture ?? (
        <Avatar entrance="none" name={name} person={person} size="lg" />
      )}

      <View style={looks.courierWords}>
        <Text style={looks.nowTitle}>{name}</Text>
        {line != null && <Text style={looks.quiet}>{line}</Text>}
      </View>

      {onMessage != null && (
        <RoundButton
          label={words.message.replace('{name}', name)}
          sign="chat"
          onPress={onMessage}
        />
      )}
      {onCall != null && (
        <RoundButton
          label={words.call.replace('{name}', name)}
          sign="phone"
          onPress={onCall}
        />
      )}
    </View>
  )
}

interface RoundButtonProps {
  label: string
  sign: IconName
  onPress: () => void
}

function RoundButton({ label, sign, onPress }: RoundButtonProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)

  function pickLook({ pressed }: PressableStateCallbackType) {
    return [looks.round, pressed && looks.roundPressed]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={pickLook}
      onPress={onPress}
    >
      <Icon
        color={design.secondaryForeground}
        height={20}
        name={sign}
        width={20}
      />
    </Pressable>
  )
}

function Thing({ thing }: { thing: TrackedThing }) {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.thing}>
      {thing.picture != null && (
        <View style={looks.thingPicture}>{thing.picture}</View>
      )}
      <View style={looks.courierWords}>
        <Text style={looks.thingTitle}>{thing.title}</Text>
        {thing.line != null && <Text style={looks.quiet}>{thing.line}</Text>}
      </View>
    </View>
  )
}

function LoadingOrder({ label }: { label: string }) {
  const looks = useLooks(describeLooks)

  return (
    <View
      accessibilityLabel={label}
      accessible
      role="status"
      style={looks.waiting}
    >
      <Skeleton entrance="none" style={looks.waitingWord} />
      <Skeleton entrance="none" style={looks.waitingTitle} />
      <Skeleton entrance="none" style={looks.waitingRoad} />
      <Skeleton entrance="none" style={looks.waitingCourier} />
    </View>
  )
}

const ROUND_SIDE = 44

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    arrival: {
      gap: 4,
    },
    arrivesLine: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: 8,
    },
    arrivesWord: {
      color: design.mutedForeground,
      fontSize: 16,
      lineHeight: 23,
    },
    before: {
      color: design.mutedForeground,
      fontSize: 16,
      lineHeight: 23,
      textDecorationLine: 'line-through',
    },
    title: {
      color: design.foreground,
      fontSize: 30,
      fontWeight: '700',
      letterSpacing: -0.8,
      lineHeight: 36,
    },
    arrivalLine: {
      color: design.foreground,
      fontSize: 17,
      fontVariant: ['tabular-nums'],
      lineHeight: 24,
    },
    reason: {
      flexDirection: 'row',
      gap: 8,
      paddingTop: 8,
    },
    reasonWords: {
      flex: 1,
      color: design.foreground,
      fontSize: 14,
      lineHeight: 18,
    },
    way: {
      gap: 14,
    },
    now: {
      flexDirection: 'row',
      alignItems: 'baseline',
      justifyContent: 'space-between',
      gap: 12,
    },
    nowTitle: {
      color: design.foreground,
      fontSize: 16,
      fontWeight: '600',
      letterSpacing: -0.2,
      lineHeight: 22,
    },
    quiet: {
      color: design.mutedForeground,
      fontSize: 14,
      fontVariant: ['tabular-nums'],
      lineHeight: 20,
    },
    fresh: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 2,
    },
    // The bar is wider than the page, for the empty room of a round button.
    freshAlone: {
      paddingEnd: 12,
    },
    freshWords: {
      flexShrink: 1,
      color: design.mutedForeground,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
      lineHeight: 18,
    },
    refresh: {
      width: ROUND_SIDE,
      height: ROUND_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: ROUND_SIDE / 2,
    },
    pressed: {
      opacity: 0.4,
    },
    attention: {
      gap: 14,
      padding: 16,
      borderWidth: 1,
      borderColor: design.foreground,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
    },
    attentionWords: {
      gap: 2,
    },
    proof: {
      gap: 8,
    },
    proofPicture: {
      height: 180,
      overflow: 'hidden',
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    map: {
      height: 200,
      overflow: 'hidden',
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    courier: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 14,
      borderTopWidth: 1,
      borderBottomWidth: 1,
      borderColor: design.border,
    },
    courierWords: {
      flex: 1,
      gap: 1,
    },
    round: {
      width: ROUND_SIDE,
      height: ROUND_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: ROUND_SIDE / 2,
      backgroundColor: design.secondary,
    },
    roundPressed: {
      backgroundColor: design.secondaryPressed,
    },
    part: {
      gap: 14,
    },
    partTitle: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: 17,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
      letterSpacing: -0.3,
      lineHeight: 24,
    },
    history: {
      maxWidth: '100%',
    },
    orderLine: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    // The button has empty room at its side. Without it, the sign ends where
    // the lines end.
    copy: {
      marginEnd: -8,
    },
    thing: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    thingPicture: {
      width: 52,
      height: 52,
      overflow: 'hidden',
      borderRadius: design.radiusMedium,
      backgroundColor: design.secondary,
    },
    thingTitle: {
      color: design.foreground,
      fontSize: 15,
      fontWeight: '500',
      lineHeight: 21,
    },
    waiting: {
      gap: 14,
    },
    waitingWord: {
      width: 64,
      height: 14,
    },
    waitingTitle: {
      width: 260,
      height: 30,
    },
    waitingRoad: {
      height: 48,
      marginVertical: 14,
      borderRadius: 24,
    },
    waitingCourier: {
      height: 72,
      borderRadius: design.radiusLarge,
    },
  })

  return looks
}

prepareLooks(describeLooks)
