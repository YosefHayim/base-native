import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from 'base-native/navigation-menu'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/navigation-menu.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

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
    <View style={looks.above}>
      <ShowcaseSheet>
        <Text style={looks.museum}>{copy.showcaseMuseum}</Text>

        <View style={looks.menu}>
          {/* The new key closes the panel once another page is chosen. */}
          <NavigationMenu key={openPage.name} entrance="none" viewport={false}>
            <NavigationMenuList style={looks.list}>
              <NavigationMenuItem value="visit">
                <NavigationMenuTrigger>
                  {copy.showcaseVisit}
                </NavigationMenuTrigger>
                <NavigationMenuContent style={looks.panel}>
                  {visitPages.map(showPageLink)}
                </NavigationMenuContent>
              </NavigationMenuItem>

              <NavigationMenuItem value="shows">
                <NavigationMenuTrigger>
                  {copy.showcaseShows}
                </NavigationMenuTrigger>
                <NavigationMenuContent style={looks.panel}>
                  {showPages.map(showPageLink)}
                </NavigationMenuContent>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
        </View>

        <View style={looks.page}>
          <Text style={looks.heading}>{openPage.name}</Text>
          <Text style={looks.line}>{openPage.line}</Text>
        </View>
      </ShowcaseSheet>
    </View>
  )
}

const looks = StyleSheet.create({
  museum: {
    color: theme.foreground,
    fontSize: 14,
    fontWeight: '600',
  },
  // Lines the first trigger's words up with the text under it.
  list: {
    marginStart: -theme.buttonPaddingHorizontal,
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
  panel: {
    position: 'absolute',
    top: '100%',
  },
  page: {
    gap: 6,
  },
  heading: {
    color: theme.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: theme.mutedForeground,
    fontSize: 15,
    lineHeight: 22,
  },
})
