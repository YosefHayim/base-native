// How an avatar works. How it looks is in avatar.tsx.
import {
  Children,
  createContext,
  type ReactNode,
  useContext,
  useState,
} from 'react'
import {
  Image,
  type ImageSourcePropType,
  type ImageStyle,
  type StyleProp,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { useDesign } from '../../design/design-provider'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import type { DrawnPerson } from '../people-description'
import type { PeopleLook } from '../people-look'
import { type Presence, PresenceMark, usePresenceWords } from '../presence-mark'
import { AvatarDrawing, type AvatarDrawingFamily } from './drawing'
import {
  type AvatarPlanSettings,
  PlanLayer,
  type PlanSizes,
  SharedIsInGroup,
  type ShownPlanLook,
  useShownPlan,
} from './plan-layer'
import { type AvatarSize, SharedAvatarSize } from './size'

export interface AvatarProps extends AvatarPlanSettings {
  name?: string
  drawing?: AvatarDrawingFamily
  // How they look, such as the hair they chose. A name only gives a neutral face.
  person?: Partial<DrawnPerson> | undefined
  // Another look for drawn people than createDesign({ people }).
  people?: PeopleLook
  blinks?: boolean
  children?: ReactNode
  style?: StyleProp<ViewStyle>
  size?: AvatarSize
  presence?: Presence
  // Said after the name, in place of the English word.
  presenceLabel?: string
  // Left out, it enters as the design says. Without that it is there in the
  // first frame, like the name beside it.
  entrance?: EntrancePreset
}

export interface AvatarImageProps {
  // An address, or a photo of the app: require('./maya.webp').
  src: string | ImageSourcePropType
  alt?: string
  style?: StyleProp<ImageStyle>
}

// A phone draws a photo of the app as large as its file, unless it gets a size.
const FILLS_THE_CIRCLE: ImageStyle = { width: '100%', height: '100%' }

interface AvatarCircleProps extends AvatarProps {
  size: AvatarSize
  // The width and height of the circle.
  sizeStyle: StyleProp<ViewStyle>
}

interface AvatarShown {
  name: string | undefined
  drawing: AvatarDrawingFamily
  person: Partial<DrawnPerson> | undefined
  people: PeopleLook | undefined
  blinks: boolean
  presence: Presence | undefined
  // What the mark says by itself, when there is no name to say it after.
  markLabel: string | undefined
  // Only when this person has one and the one who looks may see it.
  shownPlan: ShownPlanLook | undefined
}

const SharedAvatarShown = createContext<AvatarShown>({
  name: undefined,
  drawing: 'people',
  person: undefined,
  people: undefined,
  blinks: true,
  presence: undefined,
  markLabel: undefined,
  shownPlan: undefined,
})

export function AvatarCircle({
  name,
  drawing = 'people',
  person,
  people,
  blinks = true,
  children,
  style,
  size,
  sizeStyle,
  presence,
  presenceLabel,
  entrance,
  ...planSettings
}: AvatarCircleProps) {
  const design = useDesign()
  const shownPlan = useShownPlan(planSettings, size)
  const presenceWords = usePresenceWords()
  const chosenEntrance = entrance ?? design.motion.entrance
  let avatarRole: 'img' | undefined

  if (name != null) {
    avatarRole = 'img'
  }

  let spokenName = name
  let markLabel: string | undefined

  if (presence != null) {
    markLabel = presenceLabel ?? presenceWords[presence]
  }

  if (name != null && shownPlan != null) {
    spokenName = `${name}, ${shownPlan.spokenPlan}`
  }

  if (name != null && markLabel != null) {
    spokenName = `${spokenName}, ${markLabel}`
    markLabel = undefined
  }

  const shown = {
    name,
    drawing,
    person,
    people,
    blinks,
    presence,
    markLabel,
    shownPlan,
  }

  return (
    <SharedAvatarSize value={size}>
      <SharedAvatarShown value={shown}>
        <Entrance preset={chosenEntrance ?? 'none'} style={sizeStyle}>
          <View
            aria-label={spokenName}
            role={avatarRole}
            style={[sizeStyle, style]}
          >
            {children}
          </View>
        </Entrance>
      </SharedAvatarShown>
    </SharedAvatarSize>
  )
}

export function useAvatarSize(): AvatarSize {
  return useContext(SharedAvatarSize)
}

// The drawn person or animal. Without a name there is none.
export function AvatarPerson({
  style,
  pixels,
}: {
  style: StyleProp<ViewStyle>
  pixels: number
}) {
  const { name, drawing, person, people, blinks } =
    useContext(SharedAvatarShown)
  // Nobody sees a blink on 24 pixels, so a long list saves the work.
  const isLargeEnoughToBlink = useAvatarSize() != 'sm'

  if (name == null) {
    return null
  }

  return (
    <View style={style}>
      <AvatarDrawing
        blinks={blinks && isLargeEnoughToBlink}
        family={drawing}
        people={people}
        person={person}
        personName={name}
        size={pixels}
      />
    </View>
  )
}

interface AvatarPresenceProps {
  ringWidth: number
  side: number
  style: StyleProp<ViewStyle>
}

export function AvatarPresence({
  ringWidth,
  side,
  style,
}: AvatarPresenceProps) {
  const { presence, markLabel } = useContext(SharedAvatarShown)

  if (presence == null) {
    return null
  }

  return (
    <PresenceMark
      label={markLabel}
      presence={presence}
      ringWidth={ringWidth}
      side={side}
      style={style}
    />
  )
}

interface AvatarPlanProps extends PlanSizes {
  avatarSide: number
  // The gap between the mark and the picture it lies on.
  haloWidth: number
  style: StyleProp<ViewStyle>
}

export function AvatarPlan({ style, ...sizes }: AvatarPlanProps) {
  const { name, shownPlan } = useContext(SharedAvatarShown)
  // The app often knows the name before it knows the plan.
  const [cameWithTheAvatar] = useState(shownPlan != null)
  const arrival = pickPlanArrival(cameWithTheAvatar)

  if (shownPlan == null) {
    return null
  }

  // A picture with a name says "Maya Cohen, Pro" by itself. Without one, a
  // screen reader has to hear the plan here.
  if (name == null) {
    return (
      <Entrance pointerEvents="none" preset={arrival} style={style}>
        <View
          accessible={true}
          aria-label={shownPlan.spokenPlan}
          role="img"
          style={style}
        >
          <PlanLayer {...sizes} plan={shownPlan} />
        </View>
      </Entrance>
    )
  }

  return (
    <Entrance pointerEvents="none" preset={arrival} style={style}>
      <View aria-hidden={true} style={style}>
        <PlanLayer {...sizes} plan={shownPlan} />
      </View>
    </Entrance>
  )
}

// A plan that the app hears about later fades in, so it doesn't jump into view.
function pickPlanArrival(cameWithTheAvatar: boolean): EntrancePreset {
  if (cameWithTheAvatar) {
    return 'none'
  }

  return 'fade'
}

interface AvatarPhotoProps extends AvatarImageProps {
  // Added until the picture is there.
  loadingStyle: StyleProp<ImageStyle>
}

// Nothing is left of a picture that failed, so what lies under it shows.
export function AvatarPhoto({
  src,
  alt,
  style,
  loadingStyle,
}: AvatarPhotoProps) {
  const [hasFailed, setHasFailed] = useState(false)
  const [hasLoaded, setHasLoaded] = useState(false)

  if (hasFailed) {
    return null
  }

  let picture: ImageSourcePropType

  if (typeof src == 'string') {
    picture = { uri: src }
  } else {
    picture = src
  }

  return (
    <Image
      accessibilityLabel={alt}
      resizeMode="cover"
      source={picture}
      style={[FILLS_THE_CIRCLE, style, hasLoaded == false && loadingStyle]}
      onError={function markFailed() {
        setHasFailed(true)
      }}
      onLoad={function markLoaded() {
        setHasLoaded(true)
      }}
    />
  )
}

// Words are written in the style. Anything else is shown as it is.
export function AvatarLetters({
  children,
  style,
}: {
  children: ReactNode
  style: StyleProp<TextStyle>
}) {
  if (typeof children == 'string') {
    return <Text style={style}>{children}</Text>
  }

  return children
}

// Every child but the first lies a bit over the one before it.
export function AvatarOverlapped({
  children,
  overlapStyle,
}: {
  children: ReactNode
  overlapStyle: StyleProp<ViewStyle>
}) {
  return (
    <SharedIsInGroup value={true}>
      {Children.map(children, function shiftLaterAvatar(child, index) {
        if (index == 0) {
          return child
        }

        return <View style={overlapStyle}>{child}</View>
      })}
    </SharedIsInGroup>
  )
}
