import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { MenuButton, MenuButtonItem } from 'touchmade/menu-button'

import copy from '@/copy/menu-button.json'
import { docsColors } from '@/docs/theme/docs-colors'

export function MenuButtonShowcase() {
  return (
    <View style={styles.screen}>
      <View style={styles.bar}>
        <Text style={styles.brand}>{copy.brand}</Text>

        <MenuButton entrance="none" label={copy.menu}>
          <MenuButtonItem label={copy.treatments} note={copy.treatmentsNote} />
          <MenuButtonItem label={copy.book} />
          <MenuButtonItem label={copy.team} note={copy.teamNote} />
          <MenuButtonItem label={copy.giftCards} />
          <MenuButtonItem label={copy.findUs} note={copy.findUsNote} />
        </MenuButton>
      </View>

      <View style={styles.page}>
        <Text style={styles.title}>{copy.showcaseTitle}</Text>

        <View style={styles.visit}>
          <Text style={styles.words}>{copy.showcaseDay}</Text>
          <Text style={styles.quietWords}>{copy.showcaseVisit}</Text>
        </View>

        <Text style={styles.quietWords}>{copy.showcaseFree}</Text>

        {copy.showcaseTimes.map(function showTime(time) {
          return (
            <Text key={time} style={styles.words}>
              {time}
            </Text>
          )
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    width: '100%',
    maxWidth: 340,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: design.background,
    boxShadow: docsColors.sheetShadow,
  },
  bar: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingStart: 24,
    paddingEnd: 12,
  },
  brand: {
    color: design.foreground,
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  page: {
    gap: 14,
    paddingTop: 12,
    paddingHorizontal: 24,
    paddingBottom: 28,
  },
  title: {
    color: design.foreground,
    fontSize: 24,
    fontWeight: '600',
    letterSpacing: -0.5,
  },
  visit: {
    gap: 4,
    padding: 18,
    borderRadius: 16,
    backgroundColor: design.secondary,
  },
  words: {
    color: design.foreground,
    fontSize: 15,
  },
  quietWords: {
    color: design.mutedForeground,
    fontSize: 14,
  },
})
