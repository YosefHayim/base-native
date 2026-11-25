import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from 'base-native/input-group'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/input-group.json'

export function InputGroupSample() {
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
