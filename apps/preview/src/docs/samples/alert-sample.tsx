import { Alert, AlertDescription, AlertTitle } from 'base-native/alert'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/alert.json'

export function AlertSample() {
  return (
    <View style={looks.plate}>
      <Alert entrance="none">
        <AlertTitle>{copy.defaultTitle}</AlertTitle>
        <AlertDescription>{copy.defaultMessage}</AlertDescription>
      </Alert>
    </View>
  )
}

const looks = StyleSheet.create({
  plate: {
    alignSelf: 'stretch',
  },
})
