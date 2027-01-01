import {
  type StyleProp,
  StyleSheet,
  type TextStyle,
  type ViewStyle,
} from 'react-native'

// What a box asks of the row or column that it stands in.
const PLACE_LOOKS = [
  'alignSelf',
  'aspectRatio',
  'bottom',
  'display',
  'end',
  'flex',
  'flexBasis',
  'flexGrow',
  'flexShrink',
  'height',
  'left',
  'maxHeight',
  'maxWidth',
  'minHeight',
  'minWidth',
  'position',
  'right',
  'start',
  'top',
  'width',
  'zIndex',
]

function isPlaceLook([name]: [string, unknown]): boolean {
  const isDistance = name.startsWith('margin') || name.startsWith('inset')

  return isDistance || PLACE_LOOKS.includes(name)
}

function isOtherLook(look: [string, unknown]): boolean {
  return isPlaceLook(look) == false
}

// A size in points is the same in any box, and so is a distance. A share, such
// as "60%" or "flex: 1", is a share of the box around it.
function dependsOnTheRow([name, amount]: [string, unknown]): boolean {
  if (name.startsWith('flex') || name == 'alignSelf') {
    return true
  }

  return name != 'display' && typeof amount == 'string'
}

// An entrance is a box around what it moves. The outer box takes the place in
// the row or column, and the inner one fills it.
// Only the style of the app asks for a place. The own look of a part stays
// inside until then.
export function splitPlace<Look extends ViewStyle | TextStyle>(
  style: StyleProp<Look>,
  ownLook: StyleProp<Look> = null,
) {
  const appLooks = Object.entries(StyleSheet.flatten(style) ?? {})
  const askedPlaceLooks = appLooks.filter(isPlaceLook)
  const wholeLook = [ownLook, style]

  if (askedPlaceLooks.some(dependsOnTheRow) == false) {
    return { place: null, look: wholeLook }
  }

  const looks = Object.entries(StyleSheet.flatten(wholeLook) ?? {})
  const placeLooks = looks.filter(isPlaceLook)
  const place: ViewStyle = Object.fromEntries(placeLooks)
  // It fits a box and a text, whichever of the two the caller draws.
  const otherLooks: ViewStyle & TextStyle = Object.fromEntries(
    looks.filter(isOtherLook),
  )

  return { place, look: { ...otherLooks, ...fillPlace(place) } }
}

const HEIGHT_LOOKS = [
  'aspectRatio',
  'bottom',
  'flex',
  'flexBasis',
  'flexGrow',
  'height',
]

// A box that is only put aside or in the middle is as high as what is in it. On
// a phone, something that grows in there takes all the height that is free.
export function fillPlace(place: ViewStyle) {
  const isStretched = place.alignSelf == null || place.alignSelf == 'stretch'
  const hasHeight = HEIGHT_LOOKS.some(function isAsked(name) {
    return name in place
  })

  if (isStretched || hasHeight) {
    return FILLS_THE_PLACE
  }

  // The smallest height of the outer box, or a badge looks flat in there.
  const { minHeight } = place

  return { alignSelf: 'stretch', flexShrink: 1, minHeight } as const
}

const FILLS_THE_PLACE = {
  alignSelf: 'stretch',
  flexGrow: 1,
  flexShrink: 1,
} as const
