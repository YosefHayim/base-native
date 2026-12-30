import { StyleSheet, Text, type TextProps } from 'react-native'
import { design } from 'touchmade/design'

type ShowcaseTitleProps = Omit<TextProps, 'style'>

// The title at the top of a finished example.
export function ShowcaseTitle(props: ShowcaseTitleProps) {
  return <Text {...props} style={styles.title} />
}

const styles = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
})
