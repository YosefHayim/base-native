import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from 'touchmade/navigation-menu'

import copy from '@/copy/navigation-menu.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

interface MuseumPage {
  name: string
  line: string
}

const hoursPage = {
  name: copy.showcaseHours,
  line: copy.showcaseHoursLine,
}

const visitPages: readonly MuseumPage[] = [
  hoursPage,
  { name: copy.showcaseTickets, line: copy.showcaseTicketsLine },
]

const showPages: readonly MuseumPage[] = [
  { name: copy.showcaseMaps, line: copy.showcaseMapsLine },
  { name: copy.showcaseGlass, line: copy.showcaseGlassLine },
]

export function NavigationMenuShowcase() {
  const [openPage, setOpenPage] = useState<MuseumPage>(hoursPage)

  function showPageLink(page: MuseumPage) {
    function goToPage() {
      setOpenPage(page)
    }

    return (
      <NavigationMenuLink
        key={page.name}
        active={page.name == openPage.name}
        onPress={goToPage}
      >
        {page.name}
      </NavigationMenuLink>
    )
  }

  return (
    <View style={styles.above}>
      <ShowcaseSheet>
        <Text style={styles.museum}>{copy.showcaseMuseum}</Text>

        <View style={styles.menu}>
          <NavigationMenu entrance="none" viewport={false}>
            <NavigationMenuList style={styles.list}>
              <NavigationMenuItem value="visit">
                <NavigationMenuTrigger>
                  {copy.showcaseVisit}
                </NavigationMenuTrigger>
                <NavigationMenuContent>
                  {visitPages.map(showPageLink)}
                </NavigationMenuContent>
              </NavigationMenuItem>

              <NavigationMenuItem value="shows">
                <NavigationMenuTrigger>
                  {copy.showcaseShows}
                </NavigationMenuTrigger>
                <NavigationMenuContent>
                  {showPages.map(showPageLink)}
                </NavigationMenuContent>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
        </View>

        <View style={styles.page}>
          <ShowcaseTitle>{openPage.name}</ShowcaseTitle>
          <Text style={styles.line}>{openPage.line}</Text>
        </View>
      </ShowcaseSheet>
    </View>
  )
}

const styles = StyleSheet.create({
  museum: {
    color: design.foreground,
    fontSize: 14,
    fontWeight: '600',
  },
  // Lines the first trigger's words up with the text under it.
  list: {
    marginStart: -design.buttonPaddingHorizontal,
  },
  // The open panel may pass the sheet's edge, so nothing after it covers it.
  above: {
    width: '100%',
    alignItems: 'center',
    zIndex: 1,
  },
  menu: {
    zIndex: 1,
  },
  page: {
    gap: 6,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 15,
    lineHeight: 22,
  },
})
