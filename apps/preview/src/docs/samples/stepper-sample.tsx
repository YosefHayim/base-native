import { Stepper } from 'base-native/stepper'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

export function StepperSample() {
  return (
    <View style={looks.booking}>
      <View style={looks.guestRow}>
        <Text style={looks.guestKind}>Adults</Text>
        <Stepper defaultAmount={2} entrance="none" />
      </View>
      <View style={looks.guestRow}>
        <Text style={looks.guestKind}>Children</Text>
        <Stepper defaultAmount={1} entrance="none" />
      </View>
    </View>
  )
}

const bookingWidth = 224

const looks = StyleSheet.create({
  booking: {
    width: bookingWidth,
    gap: theme.buttonPaddingSmall,
    padding: theme.buttonPaddingSmall,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.background,
  },
  guestRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.actionGap,
  },
  guestKind: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
})
