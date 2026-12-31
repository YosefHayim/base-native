import {
  type ReactNode,
  type RefObject,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewInstance,
} from 'react-native'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { useWindowBackButton } from '../../hooks/use-back-button'
import { useKeyboardTop } from '../../hooks/use-keyboard-top'
import { useMovingPose } from '../../hooks/use-moving-pose'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { useMarkerStrength } from '../../hooks/use-selection-motion'
import {
  createRestingGrowth,
  type GrowingPose,
  isGrowthStill,
  type ShapeFrame,
} from '../../motion/growing-shape'
import { pickPhoneDirection } from '../../motion/moving-number/moving-number'
import {
  followPanelKeys,
  nameRole,
  silenceWindow,
} from '../../overlays/floating-panel/page'
import {
  type PanelAlign,
  WINDOW_MARGIN,
} from '../../overlays/floating-panel/rules'
import { useWindowTop, WindowTop } from '../../overlays/window-top'
import {
  MorphButtonFace,
  type MorphButtonLook,
  MorphTitleWords,
  pickInk,
  pickPlateColor,
} from './face'
import {
  canTitleTravel,
  moveMorph,
  placeMorph,
  readMorphPicture,
  readTitlePicture,
} from './places'

interface MorphButtonWindowProps {
  children: ReactNode
  look: MorphButtonLook
  // Null where the open button shows no title, as in most menus.
  title: string | null
  width: number
  align: PanelAlign
  kind: 'menu' | 'dialog'
  isClosing: boolean
  buttonRef: RefObject<ViewInstance | null>
  labelRef: RefObject<ViewInstance | null>
  onClose: () => void
  // The plate lies over the button now, so the page can hide its own.
  onCover: () => void
  // It is a button again.
  onGone: () => void
}

interface ButtonFrames {
  button: ShapeFrame
  label: ShapeFrame
}

const NO_FRAME: ShapeFrame = { left: 0, top: 0, width: 0, height: 0 }

// One plate that starts as the button and ends as the panel, in a window of its
// own, because a phone gives no touch to what stands outside of its parent.
export function MorphButtonWindow({
  children,
  look,
  title,
  width: wantedWidth,
  align,
  kind,
  isClosing,
  buttonRef,
  labelRef,
  onClose,
  onCover,
  onGone,
}: MorphButtonWindowProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const strength = useMarkerStrength()
  const isRightToLeft = useRightToLeft()
  const appWindow = useWindowDimensions()
  const keyboardTop = useKeyboardTop()
  const goBack = useWindowBackButton(true, onClose)

  const layerNode = useRef<ViewInstance>(null)
  const contentNode = useRef<ViewInstance>(null)
  const titleNode = useRef<ViewInstance>(null)
  const frames = useButtonFrames({ buttonRef, labelRef, layerNode })
  const [panelHeight, setPanelHeight] = useState(0)
  const [titlePlace, setTitlePlace] = useState(NO_FRAME)

  const windowSize = {
    width: appWindow.width,
    height: Math.min(appWindow.height, keyboardTop ?? appWindow.height),
  }
  const width = Math.min(wantedWidth, windowSize.width - WINDOW_MARGIN * 2)
  const from = frames?.button ?? NO_FRAME
  const isPlaced = frames != null && panelHeight > 0
  const to = placeMorph({
    button: from,
    panel: { width, height: panelHeight },
    window: windowSize,
    align,
    isRightToLeft,
  })

  const goal = Number(isPlaced && isClosing == false)
  const pose = useMovingPose<GrowingPose>({
    restingPose: createRestingGrowth(goal),
    movePose: function moveToGoal(frame) {
      return moveMorph({ ...frame, goal, strength })
    },
    isStill: function isAtGoal(lastPose) {
      return isGrowthStill(lastPose, goal)
    },
  })
  const isOpenAndStill = goal == 1 && isGrowthStill(pose, 1)
  const isGone = isClosing && isGrowthStill(pose, 0)

  const radiusTo = design.radiusPanel
  const picture = readMorphPicture({
    from,
    to,
    pose,
    radiusFrom: design.radiusMedium,
    radiusTo,
  })
  const { plate } = picture

  const titleFrame = {
    ...titlePlace,
    left: to.left + titlePlace.left,
    top: to.top + titlePlace.top,
  }
  const labelFrame = frames?.label ?? NO_FRAME
  const isTitleTravelling =
    title == look.label &&
    isOpenAndStill == false &&
    canTitleTravel(labelFrame, titleFrame)

  const tellCovered = useEffectEvent(onCover)
  const tellGone = useEffectEvent(onGone)
  const closeNow = useEffectEvent(onClose)

  useLayoutEffect(
    function hidePageButton() {
      if (isPlaced) {
        tellCovered()
      }
    },
    [isPlaced],
  )

  useEffect(
    function leaveWhenGone() {
      if (isGone) {
        tellGone()
      }
    },
    [isGone],
  )

  const startKeys = useEffectEvent(function startKeys() {
    if (kind == 'menu') {
      nameRole(contentNode.current, 'menu')
      silenceWindow(layerNode.current)
    }

    return followPanelKeys({
      panel: contentNode.current,
      opener: buttonRef.current,
      field: undefined,
      keys: kind,
      isRightToLeft,
      hasNeighbours: false,
      onClose: function closeByKey() {
        closeNow()
      },
      onMark: ignore,
      onSideways: ignore,
    })
  })

  useLayoutEffect(function followKeys() {
    return startKeys()
  }, [])

  function measurePanel() {
    const content = contentNode.current?.getBoundingClientRect()
    const titleRect = titleNode.current?.getBoundingClientRect()

    if (content == null || content.height == 0) {
      return
    }

    setPanelHeight(Math.ceil(content.height))

    if (titleRect != null) {
      setTitlePlace({
        left: titleRect.left - content.left,
        top: titleRect.top - content.top,
        width: titleRect.width,
        height: titleRect.height,
      })
    }
  }

  const corners = { borderRadius: picture.radius }
  const plateColor = pickPlateColor(look.variant, design)
  let rimShare = picture.openShare
  let pageDirection: 'ltr' | 'rtl' = 'ltr'
  // The content moves with the edge where its lines begin, so the first words
  // are never cut off on the way.
  let contentLeft = 0

  if (look.variant == 'outline') {
    rimShare = 1
  }

  if (isRightToLeft) {
    pageDirection = 'rtl'
    contentLeft = plate.width - width
  }

  const insideDirection = pickPhoneDirection(pageDirection)

  return (
    <Modal animationType="none" onRequestClose={goBack} transparent visible>
      <WindowTop coversBars={false}>
        <View
          collapsable={false}
          dir="ltr"
          pointerEvents={pickTouches(isClosing)}
          ref={layerNode}
          style={[styles.fill, pickPhoneDirection('ltr')]}
        >
          <Pressable
            accessible={false}
            focusable={false}
            onPress={onClose}
            style={[styles.fill, styles.outside]}
          />

          <View
            pointerEvents="box-none"
            style={[styles.plate, plate, isPlaced == false && styles.unseen]}
          >
            <View
              style={[
                styles.fill,
                styles.shadow,
                corners,
                { opacity: picture.openShare },
              ]}
            />

            <View style={[styles.fill, styles.surface, corners]}>
              <View
                style={[
                  styles.fill,
                  { backgroundColor: plateColor, opacity: picture.buttonShare },
                ]}
              />

              <View
                collapsable={false}
                dir={pageDirection}
                inert={isClosing}
                onLayout={measurePanel}
                ref={contentNode}
                style={[
                  styles.carried,
                  styles.content,
                  insideDirection,
                  {
                    left: contentLeft,
                    width,
                    opacity: picture.contentShare,
                  },
                ]}
              >
                <ScrollView
                  keyboardShouldPersistTaps="handled"
                  style={[
                    styles.scroller,
                    { maxHeight: windowSize.height - WINDOW_MARGIN * 2 },
                  ]}
                >
                  {title != null && (
                    <View
                      accessibilityRole="header"
                      collapsable={false}
                      ref={titleNode}
                      style={[styles.title, isTitleTravelling && styles.unseen]}
                    >
                      <MorphTitleWords color={design.foreground}>
                        {title}
                      </MorphTitleWords>
                    </View>
                  )}

                  {children}
                </ScrollView>
              </View>

              {picture.faceShare > 0 && (
                <View
                  aria-hidden={true}
                  dir={pageDirection}
                  style={[
                    styles.carried,
                    styles.untouchable,
                    insideDirection,
                    {
                      left: from.left - plate.left,
                      top: from.top - plate.top,
                      width: from.width,
                      opacity: picture.faceShare,
                    },
                  ]}
                >
                  <MorphButtonFace
                    {...look}
                    isLabelHidden={isTitleTravelling}
                  />
                </View>
              )}

              {isTitleTravelling && (
                <TravellingTitle
                  buttonShare={picture.buttonShare}
                  label={labelFrame}
                  look={look}
                  plate={plate}
                  pose={pose}
                  title={titleFrame}
                />
              )}

              <View
                style={[
                  styles.fill,
                  styles.rim,
                  corners,
                  { opacity: rimShare },
                ]}
              />
            </View>
          </View>
        </View>
      </WindowTop>
    </Modal>
  )
}

interface TravellingTitleProps {
  look: MorphButtonLook
  label: ShapeFrame
  title: ShapeFrame
  plate: ShapeFrame
  pose: GrowingPose
  buttonShare: number
}

// The label in the color of the button gives way to the title in the color of
// the words, and both walk the same way.
function TravellingTitle({
  look,
  label,
  title,
  plate,
  pose,
  buttonShare,
}: TravellingTitleProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const { left, top, scale } = readTitlePicture({ label, title, pose })
  const place = {
    left: left - plate.left,
    top: top - plate.top,
    // The last letter must not break into a second line.
    width: title.width + 2,
    transform: [{ scale }],
  }

  return (
    <View
      aria-hidden={true}
      style={[styles.carried, styles.untouchable, styles.walkingTitle, place]}
    >
      <View style={{ opacity: 1 - buttonShare }}>
        <MorphTitleWords color={design.foreground}>
          {look.label}
        </MorphTitleWords>
      </View>
      <View style={[styles.fill, { opacity: buttonShare }]}>
        <MorphTitleWords color={pickInk(look.variant, design)}>
          {look.label}
        </MorphTitleWords>
      </View>
    </View>
  )
}

interface FollowedNodes {
  buttonRef: RefObject<ViewInstance | null>
  labelRef: RefObject<ViewInstance | null>
  layerNode: RefObject<ViewInstance | null>
}

// The page can move under the window, and the button can get another label while
// it is open. The way back must end where the button is then.
function useButtonFrames({ buttonRef, labelRef, layerNode }: FollowedNodes) {
  const windowTop = useWindowTop()
  const [frames, setFrames] = useState<ButtonFrames | null>(null)

  const readFrames = useEffectEvent(function readFrames() {
    const layer = layerNode.current?.getBoundingClientRect()
    const button = buttonRef.current?.getBoundingClientRect()
    const label = labelRef.current?.getBoundingClientRect()

    if (layer == null || button == null || button.width == 0) {
      return
    }

    const nextFrames = {
      button: moveIntoLayer(button),
      label: NO_FRAME,
    }

    if (label != null) {
      nextFrames.label = moveIntoLayer(label)
    }

    function moveIntoLayer(frame: ShapeFrame): ShapeFrame {
      return {
        left: frame.left - (layer?.left ?? 0),
        top: frame.top - windowTop - (layer?.top ?? 0),
        width: frame.width,
        height: frame.height,
      }
    }

    if (
      frames == null ||
      isSameFrame(frames.button, nextFrames.button) == false ||
      isSameFrame(frames.label, nextFrames.label) == false
    ) {
      setFrames(nextFrames)
    }
  })

  useLayoutEffect(function followButton() {
    let nextFrame = requestAnimationFrame(followNextFrame)

    function followNextFrame() {
      readFrames()
      nextFrame = requestAnimationFrame(followNextFrame)
    }

    return function stopFollowing() {
      cancelAnimationFrame(nextFrame)
    }
  }, [])

  return frames
}

function isSameFrame(one: ShapeFrame, other: ShapeFrame): boolean {
  return (
    one.left == other.left &&
    one.top == other.top &&
    one.width == other.width &&
    one.height == other.height
  )
}

function pickTouches(isClosing: boolean) {
  if (isClosing) {
    return 'none'
  }

  return 'auto'
}

function ignore() {
  return
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    fill: {
      ...StyleSheet.absoluteFill,
    },
    outside: {
      cursor: 'auto',
    },
    plate: {
      position: 'absolute',
    },
    unseen: {
      opacity: 0,
    },
    shadow: {
      borderCurve: 'continuous',
      boxShadow: design.panelShadow,
    },
    surface: {
      overflow: 'hidden',
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    rim: {
      borderWidth: 1,
      borderColor: design.border,
      borderCurve: 'continuous',
      pointerEvents: 'none',
    },
    carried: {
      position: 'absolute',
      outlineWidth: 0,
    },
    content: {
      top: 0,
    },
    untouchable: {
      pointerEvents: 'none',
    },
    scroller: {
      flexGrow: 0,
    },
    title: {
      alignSelf: 'flex-start',
      marginTop: PANEL_PADDING,
      marginHorizontal: PANEL_PADDING,
    },
    walkingTitle: {
      transformOrigin: 'left top',
    },
  })

  return styles
}

export const PANEL_PADDING = 16

prepareStyles(createStyles)
