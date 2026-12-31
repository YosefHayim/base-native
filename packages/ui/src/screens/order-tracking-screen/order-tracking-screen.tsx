import type { ReactNode } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { Announcement } from '../../device/announcement'
import type { CopyForApp } from '../../device/copy-text'
import { Skeleton } from '../../feedback/skeleton/skeleton'
import { type ScreenAnswer, useScreenSend } from '../../hooks/use-screen-send'
import { Icon, type IconName } from '../../icons/icon/icon'
import { RefreshIcon } from '../../icons/single/refresh-glyph'
import { parcelScene } from '../../illustrations/illustration-parcel/illustration-parcel'
import { Timeline } from '../../lists-and-tables/timeline'
import { Text } from '../../words-and-labels/text/text'
import { ArrivalTime, type OrderArrival } from '../arrival-time'
import { CourierCard, type OrderCourier } from '../courier-card'
import { DeliveryRoad } from '../delivery-road'
import {
  LoadFailed,
  type OrderScreenStatus,
  ProblemLine,
} from '../order-screen-parts'
import {
  findCurrentPlace,
  isDelivered,
  listTrackingMoments,
  type TrackingStop,
} from '../order-tracking-stops'
import { ScreenButton } from '../screen-button'
import { ScreenFrame } from '../screen-frame'
import type { ScreenInsets } from '../screen-insets'
import { ScreenRow, ScreenRowGroup } from '../screen-row'
import { ThingsInOrder, type TrackedThing } from '../things-in-order'
import { type OrderTrackingWords, useTrackingWords } from './words'

export type { OrderArrival } from '../arrival-time'
export type { OrderCourier } from '../courier-card'
export type { TrackingStop } from '../order-tracking-stops'
export type { TrackedThing } from '../things-in-order'
export type { OrderTrackingWords } from './words'

export interface OrderAttention {
  title: string
  line?: string
  actionLabel: string
  onPress: () => void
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
  things,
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
  const words = useTrackingWords(passedWords)
  const styles = useStyles(createStyles)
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
  const currentStop = stops.find(function isCurrent(stop) {
    return stop.id == currentStopId
  })
  let arrivesWord = words.arrives

  // It doesn't arrive before somebody decides what happens to it.
  if (attention != null) {
    arrivesWord = words.waits
  }

  if (isDelivered(trackedStops)) {
    arrivesWord = words.arrived
  }

  // Each line inside the frame is one part. To take a part out, delete it.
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

      <ArrivalTime
        arrival={arrival}
        arrivesWord={arrivesWord}
        words={passedWords}
      />

      {attention != null && <Attention attention={attention} />}

      <DeliveryRoad
        currentStopId={currentStopId}
        stops={stops}
        words={passedWords}
      />

      {proof != null && (
        <View style={styles.proof}>
          <View style={styles.proofPicture}>{proof.picture}</View>
          <Text style={styles.quiet}>{proof.line}</Text>
        </View>
      )}

      {map != null && map != false && <View style={styles.map}>{map}</View>}

      <CourierCard
        courier={courier}
        words={passedWords}
        onCall={onCall}
        onMessage={onMessage}
      />

      {findCurrentPlace(trackedStops) != null && (
        <View style={styles.part}>
          <Text accessibilityRole="header" style={styles.partTitle}>
            {words.history}
          </Text>
          <Timeline
            entrance="none"
            moments={listTrackingMoments(trackedStops)}
            style={styles.history}
          />
        </View>
      )}

      <ThingsInOrder
        orderNumber={orderNumber}
        words={passedWords}
        onCopy={onCopy}
        {...(things != null && { things })}
      />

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
  const styles = useStyles(createStyles)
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
    return [styles.refresh, (pressed || isRefreshing) && styles.pressed]
  }

  return (
    <View style={[styles.fresh, isOffline && styles.freshAlone]}>
      <Text style={styles.freshWords}>{freshWords}</Text>
      {onRefresh != null && isOffline == false && (
        <Pressable
          accessibilityLabel={words.refresh}
          accessibilityRole="button"
          aria-busy={isRefreshing}
          style={pickLook}
          onPress={onRefresh}
        >
          <RefreshIcon color={design.foreground} height={20} width={20} />
        </Pressable>
      )}
    </View>
  )
}

function Attention({ attention }: { attention: OrderAttention }) {
  const styles = useStyles(createStyles)
  const { title, line, actionLabel, onPress } = attention

  return (
    <View role="alert" style={styles.attention}>
      <View style={styles.attentionWords}>
        <Text style={styles.attentionTitle}>{title}</Text>
        {line != null && <Text style={styles.quiet}>{line}</Text>}
      </View>
      <ScreenButton label={actionLabel} onPress={onPress} />
    </View>
  )
}

function LoadingOrder({ label }: { label: string }) {
  const styles = useStyles(createStyles)

  return (
    <View
      accessibilityLabel={label}
      accessible
      role="status"
      style={styles.waiting}
    >
      <Skeleton entrance="none" style={styles.waitingWord} />
      <Skeleton entrance="none" style={styles.waitingTitle} />
      <Skeleton entrance="none" style={styles.waitingRoad} />
      <Skeleton entrance="none" style={styles.waitingCourier} />
    </View>
  )
}

const ROUND_SIDE = 44

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    attentionTitle: {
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

  return styles
}

prepareStyles(createStyles)
