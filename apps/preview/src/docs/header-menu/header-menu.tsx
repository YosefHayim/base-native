import { usePathname } from 'expo-router'
import { StyleSheet, View } from 'react-native'

import { MenuWord } from './menu-word'
import { isMenuOfPage, menus, pricingWord } from './menus'

// The app on a phone or a tablet shows the words alone: its groups are in the
// list behind the menu button.
export function HeaderMenu() {
  const pathname = usePathname()

  return (
    <View style={styles.menu}>
      {menus.map(function showWord(menu) {
        return (
          <MenuWord
            key={menu.name}
            isCurrent={isMenuOfPage(menu, pathname)}
            word={menu}
          />
        )
      })}
      <MenuWord isCurrent={pathname == pricingWord.href} word={pricingWord} />
    </View>
  )
}

const styles = StyleSheet.create({
  menu: {
    flexDirection: 'row',
  },
})
