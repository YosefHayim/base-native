import { design } from 'base-native/design'
import { StyleSheet } from 'react-native'

// The rows in the team, the settings and the bank app.
export const rowLooks = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: -0.34,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  name: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
})
