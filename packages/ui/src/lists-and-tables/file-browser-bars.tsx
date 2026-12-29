import { useRef, useState } from 'react'
import {
  type LayoutChangeEvent,
  Pressable,
  type PressableStateCallbackType,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { drawInsideRing } from '../design/inside-ring'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { Icon, type IconName } from '../icons/icon'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '../overlays/dropdown-menu'
import { Text } from '../words-and-labels/text'
import type { FileLayout } from './file-browser-entry'
import type { BrowserEntry, FileOrder } from './file-browser-rules'
import type { FileBrowserAllWords } from './file-browser-words'

interface PathBarProps {
  path: readonly BrowserEntry[]
  words: FileBrowserAllWords
  onFolderChange: (folderId: string | null) => void
  onUpload: (() => void) | undefined
}

// Where somebody is, with every folder on the way there one press away.
export function PathBar({
  path,
  words,
  onFolderChange,
  onUpload,
}: PathBarProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const isRightToLeft = useRightToLeft()
  const isMotionReduced = useReducedMotion()
  const scrollRef = useRef<ScrollViewInstance | null>(null)
  const folderAbove = path.at(-2)?.id ?? null
  let backArrow: IconName = 'chevron-left'

  if (isRightToLeft) {
    backArrow = 'chevron-right'
  }

  function goBack() {
    onFolderChange(folderAbove)
  }

  // The open folder is the last word, and the one that must be read.
  function showLastFolder() {
    scrollRef.current?.scrollToEnd({ animated: isMotionReduced == false })
  }

  return (
    <View style={looks.pathBar}>
      {path.length > 0 && (
        <BarButton icon={backArrow} label={words.back} onPress={goBack} />
      )}

      <ScrollView
        contentContainerStyle={[
          looks.pathContent,
          path.length > 0 && looks.pathAfterArrow,
        ]}
        horizontal={true}
        onContentSizeChange={showLastFolder}
        ref={scrollRef}
        showsHorizontalScrollIndicator={false}
        style={looks.pathScroll}
      >
        <PathStep
          folderId={null}
          isLast={path.length == 0}
          name={words.top}
          onPress={onFolderChange}
        />

        {path.map(function showStep(folder, position) {
          return (
            <View key={folder.id} style={looks.pathPart}>
              <Text aria-hidden={true} style={looks.slash}>
                /
              </Text>
              <PathStep
                folderId={folder.id}
                isLast={position == path.length - 1}
                name={folder.name}
                onPress={onFolderChange}
              />
            </View>
          )
        })}
      </ScrollView>

      {onUpload != null && (
        <Pressable
          accessibilityLabel={words.upload}
          accessibilityRole="button"
          onPress={onUpload}
          style={looks.barButton}
        >
          <View style={looks.uploadPlate}>
            <Icon
              color={design.primaryForeground}
              height={18}
              name="plus"
              strokeWidth={2}
              width={18}
            />
          </View>
        </Pressable>
      )}
    </View>
  )
}

interface PathStepProps {
  folderId: string | null
  name: string
  isLast: boolean
  onPress: (folderId: string | null) => void
}

function PathStep({ folderId, name, isLast, onPress }: PathStepProps) {
  const looks = useLooks(describeLooks)

  if (isLast) {
    return (
      <View style={looks.pathStep}>
        <Text accessibilityRole="header" style={looks.openFolder}>
          {name}
        </Text>
      </View>
    )
  }

  function openFolder() {
    onPress(folderId)
  }

  function pickLook({ pressed }: PressableStateCallbackType) {
    return [looks.pathStep, pressed && looks.quietPressed]
  }

  return (
    <Pressable accessibilityRole="button" onPress={openFolder} style={pickLook}>
      <Text style={looks.otherFolder}>{name}</Text>
    </Pressable>
  )
}

interface OrderBarProps {
  order: FileOrder
  onOrderChange: (order: FileOrder) => void
  layout: FileLayout
  onLayoutChange: (layout: FileLayout) => void
  // Null when nothing can be done with chosen files.
  onChoosingChange: ((isChoosing: boolean) => void) | null
  choosing: boolean
  words: FileBrowserAllWords
}

export function OrderBar({
  order,
  onOrderChange,
  layout,
  onLayoutChange,
  onChoosingChange,
  choosing,
  words,
}: OrderBarProps) {
  const looks = useLooks(describeLooks)
  const [room, setRoom] = useState(0)
  const [ordersWidth, setOrdersWidth] = useState(0)
  const fits = room == 0 || ordersWidth <= room
  const orderChoices: readonly OrderChoice[] = [
    { label: words.byName, upwards: 'name', downwards: 'name-reversed' },
    { label: words.byDate, upwards: 'newest', downwards: 'oldest' },
    { label: words.bySize, upwards: 'largest', downwards: 'smallest' },
  ]

  function measureRoom(event: LayoutChangeEvent) {
    setRoom(event.nativeEvent.layout.width)
  }

  function measureOrders(event: LayoutChangeEvent) {
    setOrdersWidth(event.nativeEvent.layout.width)
  }

  function changeLayout() {
    if (layout == 'list') {
      onLayoutChange('grid')
      return
    }

    onLayoutChange('list')
  }

  function turnChoosing() {
    onChoosingChange?.(choosing == false)
  }

  let layoutIcon: IconName = 'grid'
  let layoutLabel = words.showGrid
  let choosingLabel = words.choose

  if (layout == 'grid') {
    layoutIcon = 'list'
    layoutLabel = words.showList
  }

  if (choosing) {
    choosingLabel = words.stopChoosing
  }

  return (
    <View style={looks.orderBar}>
      <View onLayout={measureRoom} style={looks.orders}>
        {fits && (
          <View onLayout={measureOrders} style={looks.orderRow}>
            {orderChoices.map(function showOrder(choice) {
              return (
                <OrderButton
                  choice={choice}
                  key={choice.upwards}
                  onPress={onOrderChange}
                  order={order}
                />
              )
            })}
          </View>
        )}

        {fits == false && (
          <OrderMenu
            choices={orderChoices}
            label={words.orderBy}
            onOrderChange={onOrderChange}
            order={order}
          />
        )}
      </View>

      <BarButton icon={layoutIcon} label={layoutLabel} onPress={changeLayout} />

      {onChoosingChange != null && (
        <BarButton
          icon="check-circle"
          isOn={choosing}
          label={choosingLabel}
          onPress={turnChoosing}
        />
      )}
    </View>
  )
}

interface OrderChoice {
  label: string
  // The first press gives the usual order, a second one turns it round.
  upwards: FileOrder
  downwards: FileOrder
}

function isChosenOrder(choice: OrderChoice, order: FileOrder): boolean {
  return order == choice.upwards || order == choice.downwards
}

function pickNextOrder(choice: OrderChoice, order: FileOrder): FileOrder {
  if (order == choice.upwards) {
    return choice.downwards
  }

  return choice.upwards
}

interface OrderMenuProps {
  choices: readonly OrderChoice[]
  order: FileOrder
  onOrderChange: (order: FileOrder) => void
  label: string
}

// One button with the order of now, where there is no room for all three.
function OrderMenu({ choices, order, onOrderChange, label }: OrderMenuProps) {
  const looks = useLooks(describeLooks)
  const [isOpen, setIsOpen] = useState(false)
  const chosenChoice = choices.find(function isChosen(choice) {
    return isChosenOrder(choice, order)
  })

  function changeChoice(upwards: string) {
    const nextChoice = choices.find(function isPressed(choice) {
      return choice.upwards == upwards
    })

    setIsOpen(false)

    if (nextChoice != null) {
      onOrderChange(pickNextOrder(nextChoice, order))
    }
  }

  return (
    <DropdownMenu
      entrance="none"
      onOpenChange={setIsOpen}
      open={isOpen}
      style={looks.orderMenu}
    >
      <DropdownMenuTrigger>
        <View style={looks.orderButton}>
          <Text style={[looks.orderLabel, looks.orderLabelOn]}>
            {chosenChoice?.label}
          </Text>
          <OrderArrow choice={chosenChoice} order={order} />
        </View>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>{label}</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          onValueChange={changeChoice}
          value={chosenChoice?.upwards ?? ''}
        >
          {choices.map(function showChoice(choice) {
            return (
              <DropdownMenuRadioItem
                key={choice.upwards}
                value={choice.upwards}
              >
                {choice.label}
              </DropdownMenuRadioItem>
            )
          })}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

interface OrderArrowProps {
  choice: OrderChoice | undefined
  order: FileOrder
}

function OrderArrow({ choice, order }: OrderArrowProps) {
  const design = useDesign()
  let arrow: IconName = 'arrow-down'

  if (order == choice?.downwards) {
    arrow = 'arrow-up'
  }

  return (
    <Icon
      color={design.foreground}
      height={12}
      name={arrow}
      strokeWidth={2}
      width={12}
    />
  )
}

interface OrderButtonProps {
  choice: OrderChoice
  order: FileOrder
  onPress: (order: FileOrder) => void
}

function OrderButton({ choice, order, onPress }: OrderButtonProps) {
  const looks = useLooks(describeLooks)
  const isOn = isChosenOrder(choice, order)

  function changeOrder() {
    onPress(pickNextOrder(choice, order))
  }

  function pickLook({ pressed }: PressableStateCallbackType) {
    return [looks.orderButton, pressed && looks.quietPressed]
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: isOn }}
      aria-pressed={isOn}
      onPress={changeOrder}
      style={pickLook}
    >
      <Text style={[looks.orderLabel, isOn && looks.orderLabelOn]}>
        {choice.label}
      </Text>
      {isOn && <OrderArrow choice={choice} order={order} />}
    </Pressable>
  )
}

interface BarButtonProps {
  icon: IconName
  label: string
  isOn?: boolean
  onPress: () => void
}

function BarButton({ icon, label, isOn = false, onPress }: BarButtonProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()

  function pickLook({ pressed }: PressableStateCallbackType) {
    return [
      looks.barButton,
      isOn && looks.barButtonOn,
      pressed && looks.quietPressed,
    ]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ selected: isOn }}
      onPress={onPress}
      style={pickLook}
    >
      <Icon color={design.foreground} height={20} name={icon} width={20} />
    </Pressable>
  )
}

const TOUCH_SIDE = 44

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    pathBar: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 52,
      paddingHorizontal: 4,
    },
    pathScroll: {
      flex: 1,
      minWidth: 0,
    },
    pathContent: {
      alignItems: 'center',
      paddingHorizontal: 6,
    },
    pathAfterArrow: {
      paddingStart: 0,
    },
    pathPart: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    pathStep: {
      minWidth: 28,
      height: TOUCH_SIDE,
      justifyContent: 'center',
      paddingHorizontal: 6,
      ...drawInsideRing(design.radiusMedium, 2),
    },
    slash: {
      color: design.switchTrack,
      fontSize: 15,
    },
    openFolder: {
      color: design.foreground,
      fontSize: 16,
      fontWeight: '600',
      letterSpacing: -0.3,
    },
    otherFolder: {
      color: design.mutedForeground,
      fontSize: 15,
    },
    orderBar: {
      minHeight: TOUCH_SIDE,
      flexDirection: 'row',
      alignItems: 'center',
      paddingStart: 8,
      paddingEnd: 4,
      borderTopWidth: 1,
      borderBottomWidth: 1,
      borderColor: design.border,
    },
    orders: {
      flex: 1,
      minWidth: 0,
      flexDirection: 'row',
    },
    orderRow: {
      flexShrink: 0,
      flexDirection: 'row',
    },
    orderMenu: {
      flexShrink: 0,
    },
    orderButton: {
      height: TOUCH_SIDE,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 2,
      paddingHorizontal: 8,
    },
    orderLabel: {
      color: design.mutedForeground,
      fontSize: 13,
    },
    orderLabelOn: {
      color: design.foreground,
      fontWeight: '600',
    },
    barButton: {
      width: TOUCH_SIDE,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusLarge,
    },
    barButtonOn: {
      backgroundColor: design.secondary,
    },
    quietPressed: {
      opacity: 0.55,
    },
    uploadPlate: {
      width: 32,
      height: 32,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 16,
      backgroundColor: design.primary,
    },
  })

  return looks
}

prepareLooks(describeLooks)
