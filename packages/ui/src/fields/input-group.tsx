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
import { type Design, drawFocusRing } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text, TextInput } from '../words-and-labels/text'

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
  const styles = useStyles(createStyles)

  if (typeof children == 'string') {
    return <Text style={styles.mutedLabel}>{children}</Text>
  }

  return children
}

function ButtonWords({ children, labelLook }: ButtonWordsProps) {
  if (typeof children == 'string') {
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
  const styles = useStyles(createStyles)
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

    if (field == null) {
      return
    }

    if (isFieldEditable == false) {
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

  const borderLook = pickGroupBorder(invalid, isFocused, styles)
  const disabledLook = disabled && styles.disabled
  const buckets = placeChildren(children)
  const groupStyle = [styles.group, borderLook, disabledLook, style]

  return (
    <Entrance preset={entrance} style={styles.fill}>
      <InputGroupSlot value={shared}>
        <InputGroupFieldHost value={keepField}>
          <View aria-disabled={disabled} role="group" style={groupStyle}>
            {buckets.blockStart}
            {buckets.inlineStart}
            {buckets.field}
            {buckets.inlineEnd}
            {buckets.blockEnd}
          </View>
        </InputGroupFieldHost>
      </InputGroupSlot>
    </Entrance>
  )
}

export function InputGroupAddon({
  children,
  align = 'inline-start',
  style,
}: InputGroupAddonProps) {
  const styles = useStyles(createStyles)
  const shared = useInputGroupShare()
  const alignLook = pickAddonAlign(align, styles)

  function handleAddonPress() {
    if (shared.isDisabled) {
      return
    }

    shared.askFieldFocus()
  }

  return (
    <Pressable
      onPress={handleAddonPress}
      role="group"
      style={[styles.addon, alignLook, style]}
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
  const styles = useStyles(createStyles)
  const shared = useInputGroupShare()
  const face = pickButtonFace(variant, styles)
  const sizeLook = pickButtonSize(size, styles)
  const labelSizeLook = pickButtonLabelSize(size, styles)
  const isBlocked = readIsControlBlocked(shared.isDisabled, disabled)
  // A disabled group is faded as a whole, so its button doesn't fade twice.
  const isFadedByItself = disabled && shared.isDisabled == false
  const disabledLook = isFadedByItself && styles.disabled
  const labelLook = [styles.buttonLabel, labelSizeLook, face.label]

  function handlePress() {
    if (isBlocked) {
      return
    }

    if (onPress == null) {
      return
    }

    onPress()
  }

  // A blocked button still takes the press, so the addon does not focus.
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-disabled={isBlocked}
      onPress={handlePress}
      style={[styles.button, sizeLook, face.plate, disabledLook, style]}
    >
      <ButtonWords labelLook={labelLook}>{children}</ButtonWords>
    </Pressable>
  )
}

export function InputGroupText({ children, style }: InputGroupTextProps) {
  const styles = useStyles(createStyles)

  return <Text style={[styles.mutedLabel, style]}>{children}</Text>
}

export function InputGroupInput({
  label,
  value: typed,
  onChangeText,
  placeholder,
  disabled = false,
  style,
}: InputGroupInputProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const shared = useInputGroupShare()
  const keepField = useInputGroupFieldHost()
  const isEditable = readIsFieldEditable(shared.isDisabled, disabled)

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
      aria-disabled={isEditable == false}
      editable={isEditable}
      placeholderTextColor={design.mutedForeground}
      ref={keepField}
      style={[styles.field, style]}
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
  const styles = useStyles(createStyles)
  const design = useDesign()
  const shared = useInputGroupShare()
  const keepField = useInputGroupFieldHost()
  const isEditable = readIsFieldEditable(shared.isDisabled, disabled)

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
      aria-disabled={isEditable == false}
      editable={isEditable}
      multiline={true}
      placeholderTextColor={design.mutedForeground}
      ref={keepField}
      style={[styles.field, styles.textarea, style]}
      underlineColorAndroid={design.transparent}
      onBlur={handleBlur}
      onFocus={handleFocus}
      {...writing}
    />
  )
}

const ADDON_LINE = '100%'
const BORDER_WIDTH = 1
const textareaMinHeight = 64

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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
      borderColor: design.focusRing,
      boxShadow: drawFocusRing(design),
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
      paddingHorizontal: 0,
      paddingVertical: 0,
    },
    sizeIconSm: {
      width: design.controlHeightSmall,
      height: design.controlHeightSmall,
      paddingHorizontal: 0,
      paddingVertical: 0,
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
      borderWidth: 0,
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

  return styles
}

type Styles = ReturnType<typeof createStyles>

function useInputGroupShare(): InputGroupShare {
  const shared = useContext(InputGroupSlot)

  if (shared == null) {
    throw new Error('Input group parts must sit inside InputGroup')
  }

  return shared
}

function useInputGroupFieldHost(): (field: TextInputInstance | null) => void {
  const keepField = useContext(InputGroupFieldHost)

  if (keepField == null) {
    throw new Error('Input group parts must sit inside InputGroup')
  }

  return keepField
}

function isAddonElement(
  child: ReactNode,
): child is ReactElement<InputGroupAddonProps> {
  if (isValidElement<InputGroupAddonProps>(child) == false) {
    return false
  }

  return child.type == InputGroupAddon
}

function readAddonPlace(
  align: InputGroupAddonAlign | undefined,
): InputGroupPlace {
  if (align == null) {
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
  if (isAddonElement(child) == false) {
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
  styles: Styles,
): StyleProp<ViewStyle> {
  return [isFocused && styles.focused, isInvalid && styles.invalid]
}

function pickAddonAlign(
  align: InputGroupAddonAlign,
  styles: Styles,
): ViewStyle | null {
  switch (align) {
    case 'inline-start':
      return styles.addonStart

    case 'inline-end':
      return styles.addonEnd

    case 'block-start':
      return styles.addonBlock

    case 'block-end':
      return styles.addonBlock
  }
}

function pickButtonSize(size: InputGroupButtonSize, styles: Styles): ViewStyle {
  switch (size) {
    case 'xs':
      return styles.sizeXs

    case 'sm':
      return styles.sizeSm

    case 'icon-xs':
      return styles.sizeIconXs

    case 'icon-sm':
      return styles.sizeIconSm
  }
}

function pickButtonLabelSize(
  size: InputGroupButtonSize,
  styles: Styles,
): TextStyle {
  switch (size) {
    case 'xs':
      return styles.labelExtraSmall

    case 'icon-xs':
      return styles.labelExtraSmall

    case 'sm':
      return styles.labelSmall

    case 'icon-sm':
      return styles.labelSmall
  }
}

function pickButtonFace(
  variant: InputGroupButtonVariant,
  styles: Styles,
): InputGroupButtonFace {
  switch (variant) {
    case 'primary':
      return { plate: styles.defaultPlate, label: styles.defaultLabel }

    case 'destructive':
      return { plate: styles.destructivePlate, label: styles.destructiveLabel }

    case 'outline':
      return { plate: styles.outlinePlate, label: styles.foregroundLabel }

    case 'secondary':
      return { plate: styles.secondaryPlate, label: styles.secondaryLabel }

    case 'ghost':
      return { plate: styles.clearPlate, label: styles.foregroundLabel }

    case 'link':
      return { plate: styles.clearPlate, label: styles.foregroundLabel }
  }
}

function readIsControlBlocked(
  isGroupDisabled: boolean,
  isOwnDisabled: boolean,
): boolean {
  if (isGroupDisabled) {
    return true
  }

  return isOwnDisabled
}

function readIsFieldEditable(
  isGroupDisabled: boolean,
  isFieldDisabled: boolean,
): boolean {
  return readIsControlBlocked(isGroupDisabled, isFieldDisabled) == false
}

function includeTyped(
  writing: FieldWriting,
  typed: string | undefined,
): FieldWriting {
  if (typed == null) {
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
  if (onChangeText == null) {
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
  if (placeholder == null) {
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

prepareStyles(createStyles)
