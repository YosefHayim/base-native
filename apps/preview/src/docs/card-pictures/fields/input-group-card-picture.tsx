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
    <View style={looks.plate}>
      <InputGroup entrance="none">
        <InputGroupAddon>
          <InputGroupText>{copy.addon}</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput placeholder={copy.placeholder} />
      </InputGroup>
    </View>
  )
}

const looks = StyleSheet.create({
  plate: {
    alignSelf: 'stretch',
  },
})
