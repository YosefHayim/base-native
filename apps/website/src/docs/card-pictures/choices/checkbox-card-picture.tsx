import { StyleSheet, Text, View } from 'react-native'
import { CheckMark } from 'touchmade/check-mark'
import { Checkbox } from 'touchmade/checkbox'
import { design } from 'touchmade/design'

import copy from '@/copy/checkbox.json'

export function CheckboxCardPicture() {
  return (
    <View style={styles.line}>
      <Checkbox entrance="none" label={copy.acceptLabel}>
        <CheckMark color={design.primaryForeground} />
      </Checkbox>
      <Text style={styles.label}>{copy.acceptLabel}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  line: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    gap: design.actionGap,
  },
  label: {
    flexShrink: 1,
    color: design.foreground,
    fontSize: design.labelSize,
  },
})
