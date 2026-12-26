import { theme } from 'base-native/theme'
import { StyleSheet } from 'react-native'

// The rows in the team, the settings and the bank app.
export const rowLooks = StyleSheet.create({
  title: {
    color: theme.foreground,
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
    color: theme.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
  line: {
    color: theme.mutedForeground,
    fontSize: 13,
  },
})
