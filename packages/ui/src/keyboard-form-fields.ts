export interface ElementFrame {
  top: number
  bottom: number
}

// What a browser and React Native both tell about an element on the screen.
export interface FormElement {
  tagName: string
  children: Iterable<FormElement>
  getBoundingClientRect: () => ElementFrame
  focus?: () => void
}

interface FocusedFrames {
  // The field with its label and its error text.
  block: ElementFrame
  field: ElementFrame
  visible: ElementFrame
  gap: number
}

const NATIVE_FIELD_NAME = 'TextInput'
const BROWSER_FIELD_NAMES = ['INPUT', 'TEXTAREA']

// Checkboxes and files are inputs in a browser too, but nobody types in them.
const NOT_TYPED_IN = ['checkbox', 'radio', 'file', 'range', 'color', 'button']

// The fields in the order they stand, so none has to be registered.
export function listTypedFields(element: FormElement): FormElement[] {
  if (isTypedField(element)) {
    return [element]
  }

  const fields: FormElement[] = []

  for (const child of element.children) {
    fields.push(...listTypedFields(child))
  }

  return fields
}

// The biggest part of the form that holds this field and no other one.
export function findFieldBlock(
  form: FormElement,
  field: FormElement,
): FormElement {
  for (const child of form.children) {
    const childFields = listTypedFields(child)

    if (childFields.includes(field) == false) {
      continue
    }

    if (childFields.length == 1) {
      return child
    }

    return findFieldBlock(child, field)
  }

  return field
}

// How far the form scrolls to show the field. Below zero is back up.
export function pickScrollChange({
  block,
  field,
  visible,
  gap,
}: FocusedFrames): number {
  const hiddenBelow = block.bottom + gap - visible.bottom
  const roomAbove = block.top - gap - visible.top

  if (roomAbove < 0) {
    return roomAbove
  }

  if (hiddenBelow <= 0) {
    return 0
  }

  // When both don't fit, the field itself matters more than the text around it.
  const fieldHiddenBelow = field.bottom + gap - visible.bottom
  const changeForBlock = Math.min(hiddenBelow, roomAbove)

  return Math.max(changeForBlock, fieldHiddenBelow)
}

function isTypedField(element: FormElement): boolean {
  if (element.tagName.includes(NATIVE_FIELD_NAME)) {
    return readNativeSetting(element, 'editable') != false
  }

  if (BROWSER_FIELD_NAMES.includes(element.tagName) == false) {
    return false
  }

  if (isTrue(element, 'disabled') || isTrue(element, 'readOnly')) {
    return false
  }

  if ('type' in element && typeof element.type == 'string') {
    return NOT_TYPED_IN.includes(element.type) == false
  }

  return true
}

function isTrue(element: object, setting: string): boolean {
  return Reflect.get(element, setting) == true
}

// React Native has no public way to ask a field for its settings, so this
// follows the path it uses itself. Nothing there means the default.
function readNativeSetting(element: object, setting: string): unknown {
  const path = [
    '__internalInstanceHandle',
    'stateNode',
    'canonical',
    'currentProps',
    setting,
  ]
  let place: unknown = element

  for (const step of path) {
    if (typeof place != 'object' || place == null) {
      return undefined
    }

    place = Reflect.get(place, step)
  }

  return place
}
