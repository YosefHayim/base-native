import { StyleSheet, View } from 'react-native'
import { HeaderNavigation } from 'touchmade/header-navigation'

import copy from '@/copy/header-navigation.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

interface HeaderLink {
  name: string
  sublinks: readonly string[]
}

export function HeaderNavigationCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={headerCardPictureHeight}
      cardPictureWidth={headerCardPictureWidth}
    >
      <View style={styles.page}>
        <HeaderNavigation
          closeMenuLabel={copy.closeMenu}
          currentCaption={copy.currentCaption}
          entrance="none"
          links={harborLinks}
          menuLabel={copy.menu}
          primaryAction="New"
          productName={copy.productName}
          secondaryAction={copy.invite}
          layout="simple"
        />
      </View>
    </FittedCardPicture>
  )
}

const headerCardPictureWidth = 340
const headerCardPictureHeight = 168

const styles = StyleSheet.create({
  page: {
    flex: 1,
    justifyContent: 'center',
  },
})

const harborLinks: readonly HeaderLink[] = [
  {
    name: copy.desk,
    sublinks: [copy.inbox, copy.drafts, copy.sent],
  },
  {
    name: copy.tasks,
    sublinks: [copy.openTasks, copy.doneTasks, copy.laterTasks],
  },
]
