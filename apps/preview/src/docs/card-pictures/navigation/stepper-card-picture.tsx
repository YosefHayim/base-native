import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Stepper } from 'touchmade/stepper'

export function StepperCardPicture() {
  return (
    <View style={looks.booking}>
      <View style={looks.guestRow}>
        <Text style={looks.guestKind}>Adults</Text>
        <Stepper defaultValue={2} entrance="none" />
      </View>
      <View style={looks.guestRow}>
        <Text style={looks.guestKind}>Children</Text>
        <Stepper defaultValue={1} entrance="none" />
      </View>
    </View>
  )
}

const bookingWidth = 224

const looks = StyleSheet.create({
  booking: {
    width: bookingWidth,
    gap: design.buttonPaddingSmall,
    padding: design.buttonPaddingSmall,
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: design.radiusLarge,
    backgroundColor: design.background,
  },
  guestRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: design.actionGap,
  },
  guestKind: {
    color: design.foreground,
    fontSize: design.labelSize,
    fontWeight: '500',
  },
})
