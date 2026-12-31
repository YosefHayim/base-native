import { usePathname } from 'expo-router'
import { StyleSheet, View } from 'react-native'

import { MenuWord } from './menu-word'
import { isMenuOfPage, menus, plainWords } from './menus'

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
      {plainWords.map(function showPlainWord(word) {
        return (
          <MenuWord
            key={word.name}
            isCurrent={pathname == word.href}
            word={word}
          />
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  menu: {
    flexDirection: 'row',
  },
})
