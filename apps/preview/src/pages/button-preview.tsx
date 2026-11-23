import { Button } from 'base-native/button'
import { StyleSheet, View } from 'react-native'

import en from '../en.json'

function ignorePress() {}

export function ButtonPreview() {
  return (
    <View style={looks.stack}>
      <Button
        isDisabled={false}
        label={en.buttonLink}
        variant="primary"
        onPress={ignorePress}
      />
      <Button
        isDisabled={false}
        label={en.buttonOutline}
        variant="outline"
        onPress={ignorePress}
      />
      <Button
        isDisabled
        label={en.buttonDisabled}
        variant="primary"
        onPress={ignorePress}
      />
    </View>
  )
}

const looks = StyleSheet.create({
  stack: {
    gap: 12,
    alignItems: 'flex-start',
  },
})
