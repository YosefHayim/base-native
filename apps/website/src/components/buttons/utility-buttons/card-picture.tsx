import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { UtilityButton } from 'touchmade/utility-buttons'

export function UtilityButtonsCardPicture() {
  return (
    <View style={styles.row}>
      <UtilityButton action="copy" entrance="none" />
      <UtilityButton action="edit" entrance="none" />
      <UtilityButton action="expand" entrance="none" />
      <UtilityButton action="settings" entrance="none" />
      <UtilityButton action="more" entrance="none" />
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: design.actionGap,
  },
})
