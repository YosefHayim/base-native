import { Children, type ReactElement } from 'react'
import { Platform, ScrollView, type ScrollViewProps } from 'react-native'

// A list that is upside down puts its newest row first on the page. A browser
// goes by that order with the Tab key and a screen reader, so here the oldest
// row comes first on the page, and the rows are laid out from the other end.
function ReadingOrderScroll({
  children,
  contentContainerStyle,
  ...scrollProps
}: ScrollViewProps) {
  const oldestFirst = Children.toArray(children).reverse()

  return (
    <ScrollView
      {...scrollProps}
      contentContainerStyle={[contentContainerStyle, FROM_THE_OTHER_END]}
    >
      {oldestFirst}
    </ScrollView>
  )
}

// The rows stand at the oldest end, as with flex-end in a list from the top.
const FROM_THE_OTHER_END = {
  flexDirection: 'column-reverse',
  justifyContent: 'flex-start',
} as const

function renderReadingOrderScroll(
  scrollProps: ScrollViewProps,
): ReactElement<ScrollViewProps> {
  return <ReadingOrderScroll {...scrollProps} />
}

// For renderScrollComponent of an upside-down FlatList. Phones read by where
// things stand, and keep their own scroll view.
export function pickReadingOrderScroll() {
  if (Platform.OS == 'web') {
    return renderReadingOrderScroll
  }

  return undefined
}
