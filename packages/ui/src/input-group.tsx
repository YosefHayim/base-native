import {
  Children,
  createContext,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  type TextInputInstance,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from './design'
import { prepareLooks, useDesign, useLooks } from './design-provider'
import { Entrance, type EntrancePreset } from './entrance'
import { Text, TextInput } from './text'

type InputGroupAddonAlign =
  'inline-start' | 'inline-end' | 'block-start' | 'block-end'

type InputGroupButtonVariant =
  'primary' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link'

type InputGroupButtonSize = 'xs' | 'sm' | 'icon-xs' | 'icon-sm'

type InputGroupPlace =
  'block-start' | 'inline-start' | 'field' | 'inline-end' | 'block-end'

interface InputGroupShare {
  askFieldFocus: () => void
  isDisabled: boolean
  isFocused: boolean
  markBlurred: () => void
  markFocused: () => void
  noteFieldEditable: (isEditable: boolean) => void
}

interface InputGroupBuckets {
  blockStart: ReactNode[]
  inlineStart: ReactNode[]
  field: ReactNode[]
  inlineEnd: ReactNode[]
  blockEnd: ReactNode[]
}

interface FieldWriting {
  value?: string
  onChangeText?: (typed: string) => void
  placeholder?: string
}

interface FieldWritingParts {
  typed: string | undefined
  onChangeText: ((typed: string) => void) | undefined
  placeholder: string | undefined
}

interface InputGroupButtonFace {
  plate: ViewStyle
  label: TextStyle
}

interface AddonWordsProps {
  children: ReactNode
}

interface ButtonWordsProps {
  children: ReactNode
  labelLook: StyleProp<TextStyle>
}

interface InputGroupProps {
  children: ReactNode
  disabled?: boolean
  invalid?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface InputGroupAddonProps {
  children: ReactNode
  align?: InputGroupAddonAlign
  style?: StyleProp<ViewStyle>
}

interface InputGroupButtonProps {
  // Names a button that shows only an icon.
  label?: string
  children: ReactNode
  variant?: InputGroupButtonVariant
  size?: InputGroupButtonSize
  onPress?: () => void
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

interface InputGroupTextProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface InputGroupInputProps {
  // What a screen reader says. Nothing is shown.
  label?: string
  value?: string
  onChangeText?: (typed: string) => void
  placeholder?: string
  disabled?: boolean
  style?: StyleProp<TextStyle>
}

interface InputGroupTextareaProps {
  // What a screen reader says. Nothing is shown.
  label?: string
  value?: string
  onChangeText?: (typed: string) => void
  placeholder?: string
  disabled?: boolean
  style?: StyleProp<TextStyle>
}

function AddonWords({ children }: AddonWordsProps) {
  const looks = useLooks(describeLooks)
  const isWords = typeof children == 'string'

  if (isWords) {
    return <Text style={looks.mutedLabel}>{children}</Text>
  }

  return children
}

function ButtonWords({ children, labelLook }: ButtonWordsProps) {
  const isWords = typeof children == 'string'

  if (isWords) {
    return <Text style={labelLook}>{children}</Text>
  }

  return children
}

export function InputGroup({
  children,
  disabled = false,
  invalid = false,
  style,
  entrance,
}: InputGroupProps) {
  const looks = useLooks(describeLooks)
  const [isFocused, setIsFocused] = useState(false)
  const [isFieldEditable, setIsFieldEditable] = useState(true)
  const fieldHost = useRef<TextInputInstance | null>(null)

  function markFocused() {
    setIsFocused(true)
  }

  function markBlurred() {
    setIsFocused(false)
  }

  function keepField(field: TextInputInstance | null) {
    fieldHost.current = field
  }

  function noteFieldEditable(isEditable: boolean) {
    setIsFieldEditable(isEditable)
  }

  function askFieldFocus() {
    const field = fieldHost.current
    const isFieldMissing = field == null

    if (isFieldMissing) {
      return
    }

    const isFieldBlocked = isFieldEditable == false

    if (isFieldBlocked) {
      return
    }

    field.focus()
  }

  const shared: InputGroupShare = {
    askFieldFocus,
    isDisabled: disabled,
    isFocused,
    markBlurred,
    markFocused,
    noteFieldEditable,
  }

  const borderLook = pickGroupBorder(invalid, isFocused, looks)
  const disabledLook = pickGroupDisabled(disabled, looks)
  const buckets = placeChildren(children)
  const groupStyle = [looks.group, borderLook, disabledLook, style]

  return (
    <Entrance preset={entrance} style={looks.fill}>
      <InputGroupSlot.Provider value={shared}>
        <InputGroupFieldHost.Provider value={keepField}>
          <View
            accessibilityState={{ disabled }}
            role="group"
            style={groupStyle}
          >
            {buckets.blockStart}
            {buckets.inlineStart}
            {buckets.field}
            {buckets.inlineEnd}
            {buckets.blockEnd}
          </View>
        </InputGroupFieldHost.Provider>
      </InputGroupSlot.Provider>
    </Entrance>
  )
}

export function InputGroupAddon({
  children,
  align = 'inline-start',
  style,
}: InputGroupAddonProps) {
  const looks = useLooks(describeLooks)
  const shared = useInputGroupShare()
  const alignLook = pickAddonAlign(align, looks)

  function handleAddonPress() {
    const isGroupDisabled = shared.isDisabled

    if (isGroupDisabled) {
      return
    }

    shared.askFieldFocus()
  }

  return (
    <Pressable
      onPress={handleAddonPress}
      role="group"
      style={[looks.addon, alignLook, style]}
    >
      <AddonWords>{children}</AddonWords>
    </Pressable>
  )
}

export function InputGroupButton({
  label,
  children,
  variant = 'ghost',
  size = 'xs',
  onPress,
  disabled = false,
  style,
}: InputGroupButtonProps) {
  const looks = useLooks(describeLooks)
  const shared = useInputGroupShare()
  const face = pickButtonFace(variant, looks)
  const sizeLook = pickButtonSize(size, looks)
  const labelSizeLook = pickButtonLabelSize(size, looks)
  const isBlocked = readIsControlBlocked(shared.isDisabled, disabled)
  const disabledLook = pickButtonDisabledLook(
    disabled,
    shared.isDisabled,
    looks,
  )
  const labelLook = [looks.buttonLabel, labelSizeLook, face.label]

  function handlePress() {
    const isPressBlocked = isBlocked

    if (isPressBlocked) {
      return
    }

    const isMissingPress = onPress == null

    if (isMissingPress) {
      return
    }

    onPress()
  }

  // A blocked button still takes the press, so the addon does not focus.
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ disabled: isBlocked }}
      onPress={handlePress}
      style={[looks.button, sizeLook, face.plate, disabledLook, style]}
    >
      <ButtonWords labelLook={labelLook}>{children}</ButtonWords>
    </Pressable>
  )
}

export function InputGroupText({ children, style }: InputGroupTextProps) {
  const looks = useLooks(describeLooks)

  return <Text style={[looks.mutedLabel, style]}>{children}</Text>
}

export function InputGroupInput({
  label,
  value: typed,
  onChangeText,
  placeholder,
  disabled = false,
  style,
}: InputGroupInputProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const shared = useInputGroupShare()
  const keepField = useInputGroupFieldHost()
  const isEditable = readIsFieldEditable(shared.isDisabled, disabled)
  const isFieldDisabled = isEditable == false

  useEffect(function rememberFieldEditable() {
    shared.noteFieldEditable(isEditable)
  })

  const writing = readFieldWriting({
    onChangeText,
    placeholder,
    typed,
  })

  function handleFocus() {
    shared.markFocused()
  }

  function handleBlur() {
    shared.markBlurred()
  }

  return (
    <TextInput
      accessibilityLabel={label}
      accessibilityState={{ disabled: isFieldDisabled }}
      editable={isEditable}
      placeholderTextColor={design.mutedForeground}
      ref={keepField}
      style={[looks.field, style]}
      underlineColorAndroid={design.transparent}
      onBlur={handleBlur}
      onFocus={handleFocus}
      {...writing}
    />
  )
}

export function InputGroupTextarea({
  label,
  value: typed,
  onChangeText,
  placeholder,
  disabled = false,
  style,
}: InputGroupTextareaProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const shared = useInputGroupShare()
  const keepField = useInputGroupFieldHost()
  const isEditable = readIsFieldEditable(shared.isDisabled, disabled)
  const isFieldDisabled = isEditable == false

  useEffect(function rememberFieldEditable() {
    shared.noteFieldEditable(isEditable)
  })

  const writing = readFieldWriting({
    onChangeText,
    placeholder,
    typed,
  })

  function handleFocus() {
    shared.markFocused()
  }

  function handleBlur() {
    shared.markBlurred()
  }

  return (
    <TextInput
      accessibilityLabel={label}
      accessibilityState={{ disabled: isFieldDisabled }}
      editable={isEditable}
      multiline={true}
      placeholderTextColor={design.mutedForeground}
      ref={keepField}
      style={[looks.field, looks.textarea, style]}
      underlineColorAndroid={design.transparent}
      onBlur={handleBlur}
      onFocus={handleFocus}
      {...writing}
    />
  )
}

const ADDON_LINE = '100%'
const BORDER_WIDTH = 1
const ICON_PADDING = 0
const fieldBorderWidth = 0
const textareaMinHeight = 64

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    fill: {
      width: ADDON_LINE,
    },
    group: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      width: ADDON_LINE,
      minHeight: design.controlHeight,
      borderWidth: BORDER_WIDTH,
      borderColor: design.input,
      borderRadius: design.radiusMedium,
      backgroundColor: design.background,
    },
    focused: {
      borderColor: design.ring,
      boxShadow: [
        {
          offsetX: 0,
          offsetY: 0,
          blurRadius: 0,
          spreadDistance: design.focusRingWidth,
          color: design.focusRing,
        },
      ],
    },
    invalid: {
      borderColor: design.destructive,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    addon: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: design.actionGap,
      paddingHorizontal: design.fieldPaddingHorizontal,
      paddingVertical: design.captionGap,
    },
    // The field has its own padding on the side that faces the addon.
    addonStart: {
      paddingEnd: 0,
    },
    addonEnd: {
      paddingStart: 0,
      paddingEnd: design.captionGap,
    },
    addonBlock: {
      alignSelf: 'stretch',
      flexBasis: ADDON_LINE,
      justifyContent: 'flex-start',
      minWidth: ADDON_LINE,
      width: ADDON_LINE,
    },
    mutedLabel: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    button: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: design.captionGap,
      borderRadius: design.radiusMedium,
    },
    buttonLabel: {
      fontSize: design.labelSize,
      fontWeight: '500',
      textAlignVertical: 'center',
      includeFontPadding: false,
    },
    labelExtraSmall: {
      lineHeight: design.controlHeightExtraSmall,
    },
    labelSmall: {
      lineHeight: design.controlHeightSmall,
    },
    sizeXs: {
      height: design.controlHeightExtraSmall,
      paddingHorizontal: design.buttonPaddingExtraSmall,
    },
    sizeSm: {
      height: design.controlHeightSmall,
      paddingHorizontal: design.buttonPaddingSmall,
    },
    sizeIconXs: {
      width: design.controlHeightExtraSmall,
      height: design.controlHeightExtraSmall,
      paddingHorizontal: ICON_PADDING,
      paddingVertical: ICON_PADDING,
    },
    sizeIconSm: {
      width: design.controlHeightSmall,
      height: design.controlHeightSmall,
      paddingHorizontal: ICON_PADDING,
      paddingVertical: ICON_PADDING,
    },
    defaultPlate: {
      backgroundColor: design.primary,
    },
    destructivePlate: {
      backgroundColor: design.destructive,
    },
    outlinePlate: {
      backgroundColor: design.transparent,
      borderWidth: BORDER_WIDTH,
      borderColor: design.border,
    },
    secondaryPlate: {
      backgroundColor: design.secondary,
    },
    clearPlate: {
      backgroundColor: design.transparent,
    },
    defaultLabel: {
      color: design.primaryForeground,
    },
    destructiveLabel: {
      color: design.destructiveForeground,
    },
    secondaryLabel: {
      color: design.secondaryForeground,
    },
    foregroundLabel: {
      color: design.foreground,
    },
    field: {
      flex: 1,
      minWidth: 0,
      minHeight: design.controlHeight - BORDER_WIDTH * 2,
      paddingHorizontal: design.fieldPaddingHorizontal,
      paddingVertical: design.captionGap,
      borderWidth: fieldBorderWidth,
      backgroundColor: design.transparent,
      color: design.foreground,
      fontSize: design.labelSize,
      // The group draws the focus ring, not the browser.
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
    textarea: {
      minHeight: textareaMinHeight,
      // Android centers a multiline field unless the text starts at the top.
      textAlignVertical: 'top',
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function useInputGroupShare(): InputGroupShare {
  const shared = useContext(InputGroupSlot)

  const isShareMissing = shared == null

  if (isShareMissing) {
    throw new Error('Input group parts must sit inside InputGroup')
  }

  return shared
}

function useInputGroupFieldHost(): (field: TextInputInstance | null) => void {
  const keepField = useContext(InputGroupFieldHost)
  const isHostMissing = keepField == null

  if (isHostMissing) {
    throw new Error('Input group parts must sit inside InputGroup')
  }

  return keepField
}

function isAddonElement(
  child: ReactNode,
): child is ReactElement<InputGroupAddonProps> {
  const isElement = isValidElement<InputGroupAddonProps>(child)

  const isNotElement = isElement == false

  if (isNotElement) {
    return false
  }

  const isAddon = child.type == InputGroupAddon

  return isAddon
}

function readAddonPlace(
  align: InputGroupAddonAlign | undefined,
): InputGroupPlace {
  const isAlignMissing = align == null

  if (isAlignMissing) {
    return 'inline-start'
  }

  switch (align) {
    case 'inline-start':
      return 'inline-start'

    case 'inline-end':
      return 'inline-end'

    case 'block-start':
      return 'block-start'

    case 'block-end':
      return 'block-end'
  }
}

function readChildPlace(child: ReactNode): InputGroupPlace {
  const isAddon = isAddonElement(child)

  const isNotAddon = isAddon == false

  if (isNotAddon) {
    return 'field'
  }

  return readAddonPlace(child.props.align)
}

function pickBucket(
  place: InputGroupPlace,
  buckets: InputGroupBuckets,
): ReactNode[] {
  switch (place) {
    case 'block-start':
      return buckets.blockStart

    case 'inline-start':
      return buckets.inlineStart

    case 'field':
      return buckets.field

    case 'inline-end':
      return buckets.inlineEnd

    case 'block-end':
      return buckets.blockEnd
  }
}

// React Native has no flex order, so the group places each addon by its align.
function placeChildren(children: ReactNode): InputGroupBuckets {
  const buckets: InputGroupBuckets = {
    blockStart: [],
    inlineStart: [],
    field: [],
    inlineEnd: [],
    blockEnd: [],
  }

  const childList = Children.toArray(children)

  for (const child of childList) {
    const place = readChildPlace(child)
    const bucket = pickBucket(place, buckets)

    bucket.push(child)
  }

  return buckets
}

function pickGroupBorder(
  isInvalid: boolean,
  isFocused: boolean,
  looks: Looks,
): ViewStyle | null {
  const isBorderInvalid = isInvalid

  if (isBorderInvalid) {
    return looks.invalid
  }

  const isBorderFocused = isFocused

  if (isBorderFocused) {
    return looks.focused
  }

  return null
}

function pickGroupDisabled(
  isDisabled: boolean,
  looks: Looks,
): ViewStyle | null {
  const isGroupDisabled = isDisabled

  if (isGroupDisabled) {
    return looks.disabled
  }

  return null
}

function pickAddonAlign(
  align: InputGroupAddonAlign,
  looks: Looks,
): ViewStyle | null {
  switch (align) {
    case 'inline-start':
      return looks.addonStart

    case 'inline-end':
      return looks.addonEnd

    case 'block-start':
      return looks.addonBlock

    case 'block-end':
      return looks.addonBlock
  }
}

function pickButtonSize(size: InputGroupButtonSize, looks: Looks): ViewStyle {
  switch (size) {
    case 'xs':
      return looks.sizeXs

    case 'sm':
      return looks.sizeSm

    case 'icon-xs':
      return looks.sizeIconXs

    case 'icon-sm':
      return looks.sizeIconSm
  }
}

function pickButtonLabelSize(
  size: InputGroupButtonSize,
  looks: Looks,
): TextStyle {
  switch (size) {
    case 'xs':
      return looks.labelExtraSmall

    case 'icon-xs':
      return looks.labelExtraSmall

    case 'sm':
      return looks.labelSmall

    case 'icon-sm':
      return looks.labelSmall
  }
}

function pickButtonFace(
  variant: InputGroupButtonVariant,
  looks: Looks,
): InputGroupButtonFace {
  switch (variant) {
    case 'primary':
      return { plate: looks.defaultPlate, label: looks.defaultLabel }

    case 'destructive':
      return { plate: looks.destructivePlate, label: looks.destructiveLabel }

    case 'outline':
      return { plate: looks.outlinePlate, label: looks.foregroundLabel }

    case 'secondary':
      return { plate: looks.secondaryPlate, label: looks.secondaryLabel }

    case 'ghost':
      return { plate: looks.clearPlate, label: looks.foregroundLabel }

    case 'link':
      return { plate: looks.clearPlate, label: looks.foregroundLabel }
  }
}

function readIsControlBlocked(
  isGroupDisabled: boolean,
  isOwnDisabled: boolean,
): boolean {
  const isBlockedByGroup = isGroupDisabled

  if (isBlockedByGroup) {
    return true
  }

  return isOwnDisabled
}

function readIsFieldEditable(
  isGroupDisabled: boolean,
  isFieldDisabled: boolean,
): boolean {
  const isBlocked = readIsControlBlocked(isGroupDisabled, isFieldDisabled)
  const isEditable = isBlocked == false

  return isEditable
}

function pickButtonDisabledLook(
  isOwnDisabled: boolean,
  isGroupDisabled: boolean,
  looks: Looks,
): ViewStyle | null {
  const isOwnEnabled = isOwnDisabled == false

  if (isOwnEnabled) {
    return null
  }

  const isGroupFaded = isGroupDisabled

  if (isGroupFaded) {
    return null
  }

  return looks.disabled
}

function includeTyped(
  writing: FieldWriting,
  typed: string | undefined,
): FieldWriting {
  const isTypedMissing = typed == null

  if (isTypedMissing) {
    return writing
  }

  return {
    ...writing,
    value: typed,
  }
}

function includeChange(
  writing: FieldWriting,
  onChangeText: ((typed: string) => void) | undefined,
): FieldWriting {
  const isChangeMissing = onChangeText == null

  if (isChangeMissing) {
    return writing
  }

  return {
    ...writing,
    onChangeText,
  }
}

function includePlaceholder(
  writing: FieldWriting,
  placeholder: string | undefined,
): FieldWriting {
  const isPlaceholderMissing = placeholder == null

  if (isPlaceholderMissing) {
    return writing
  }

  return {
    ...writing,
    placeholder,
  }
}

function readFieldWriting(writingParts: FieldWritingParts): FieldWriting {
  const withTyped = includeTyped({}, writingParts.typed)
  const withChange = includeChange(withTyped, writingParts.onChangeText)

  return includePlaceholder(withChange, writingParts.placeholder)
}

const InputGroupSlot = createContext<InputGroupShare | null>(null)
const InputGroupFieldHost = createContext<
  ((field: TextInputInstance | null) => void) | null
>(null)

prepareLooks(describeLooks)
