import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { UtilityButton } from 'touchmade/utility-buttons'

import copy from '@/copy/utility-buttons.json'

export function UtilityButtonsCardPicture() {
  return (
    <View style={styles.row}>
      <UtilityButton action="copy" entrance="none" label={copy.copy} />
      <UtilityButton action="edit" entrance="none" label={copy.edit} />
      <UtilityButton action="expand" entrance="none" label={copy.expand} />
      <UtilityButton action="settings" entrance="none" label={copy.settings} />
      <UtilityButton action="more" entrance="none" label={copy.more} />
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: design.actionGap,
  },
})
