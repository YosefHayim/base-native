import { StyleSheet, View } from 'react-native'
import { Alert, AlertDescription, AlertTitle } from 'touchmade/alert'

import copy from '@/copy/alert.json'

export function AlertCardPicture() {
  return (
    <View style={styles.plate}>
      <Alert entrance="none">
        <AlertTitle>{copy.defaultTitle}</AlertTitle>
        <AlertDescription>{copy.defaultMessage}</AlertDescription>
      </Alert>
    </View>
  )
}

const styles = StyleSheet.create({
  plate: {
    alignSelf: 'stretch',
  },
})
