import { StyleSheet, View } from 'react-native'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from 'touchmade/input-group'

import copy from '@/copy/input-group.json'

export function InputGroupCardPicture() {
  return (
    <View style={styles.plate}>
      <InputGroup entrance="none">
        <InputGroupAddon>
          <InputGroupText>{copy.addon}</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput placeholder={copy.placeholder} />
      </InputGroup>
    </View>
  )
}

const styles = StyleSheet.create({
  plate: {
    alignSelf: 'stretch',
  },
})
