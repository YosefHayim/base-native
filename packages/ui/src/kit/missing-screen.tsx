import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import type { Design } from 'touchmade/design'
import { prepareStyles, useStyles } from 'touchmade/design-provider'
import type { ScreenInsets } from 'touchmade/parts/screen-insets'
import { Text } from 'touchmade/text'

interface MissingScreenProps {
  screenName: string
  insets: ScreenInsets
  onBack: () => void
}

// A button led to a screen that nobody picked, so its place is still free.
export function MissingScreen({
  screenName,
  insets,
  onBack,
}: MissingScreenProps) {
  const styles = useStyles(createStyles)
  const screenRoom = { paddingTop: insets.top, paddingBottom: insets.bottom }

  return (
    <View style={[styles.page, screenRoom]}>
      <Text aria-level={1} role="heading" style={styles.title}>
        This screen is not picked yet
      </Text>
      <Text style={styles.line}>
        {`Add it with "npx touchmade add ${screenName}", or build your own.`}
      </Text>
      <Button label="Go back" variant="outline" onPress={onBack} />
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    page: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: design.dialogGap,
      paddingHorizontal: 28,
      backgroundColor: design.background,
    },
    title: {
      color: design.foreground,
      fontSize: design.titleSize,
      fontWeight: '600',
      textAlign: 'center',
    },
    line: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: 22,
      textAlign: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)
