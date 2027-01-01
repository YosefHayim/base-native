import { StyleSheet, View } from 'react-native'
import { Breadcrumb } from 'touchmade/breadcrumb'

import copy from '@/copy/breadcrumb.json'

const trail = [copy.homeFolder, ...copy.folders]

export function BreadcrumbCardPicture() {
  return (
    <View style={styles.place}>
      <Breadcrumb crumbs={trail} entrance="none" />
    </View>
  )
}

const styles = StyleSheet.create({
  // Room for the pile, one page above and this page.
  place: {
    width: 184,
  },
})
