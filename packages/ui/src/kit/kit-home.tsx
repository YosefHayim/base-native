import { ScrollView, StyleSheet } from 'react-native'
import type { Design } from 'touchmade/design'
import { prepareLooks, useLooks } from 'touchmade/design-provider'
import type { ScreenInsets } from 'touchmade/screen-insets'
import { ScreenRow, ScreenRowGroup } from 'touchmade/screen-row'
import { Text } from 'touchmade/text'
import type { KitPiece, KitScreen } from './kit-types'

interface KitHomeProps {
  pieces: readonly KitPiece[]
  screens: readonly KitScreen[]
  insets: ScreenInsets
  onOpenScreen: (screenName: string) => void
}

// The first screen: every component you picked, and a way to every screen.
export function KitHome({
  pieces,
  screens,
  insets,
  onOpenScreen,
}: KitHomeProps) {
  const looks = useLooks(describeLooks)
  const pageRoom = {
    paddingTop: insets.top + PAGE_PADDING,
    paddingBottom: insets.bottom + PAGE_PADDING,
  }

  return (
    <ScrollView
      contentContainerStyle={[looks.content, pageRoom]}
      keyboardShouldPersistTaps="handled"
      style={looks.page}
    >
      <Text aria-level={1} role="heading" style={looks.title}>
        My app
      </Text>

      {pieces.map(function showPiece({ name, Piece }) {
        return <Piece key={name} />
      })}

      {screens.length > 0 && (
        <ScreenRowGroup title="Screens">
          {screens.map(function showScreen({ name, title }) {
            return (
              <ScreenRow
                key={name}
                title={title}
                onPress={function handlePress() {
                  onOpenScreen(name)
                }}
              />
            )
          })}
        </ScreenRowGroup>
      )}
    </ScrollView>
  )
}

const PAGE_PADDING = 20

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    page: {
      flex: 1,
      backgroundColor: design.background,
    },
    content: {
      width: '100%',
      maxWidth: 520,
      alignSelf: 'center',
      gap: 28,
      paddingHorizontal: PAGE_PADDING,
    },
    title: {
      color: design.foreground,
      fontSize: design.pageTitleSize,
      fontWeight: '700',
      letterSpacing: -0.6,
    },
  })

  return looks
}

prepareLooks(describeLooks)
