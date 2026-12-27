import { design } from 'base-native/design'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from 'base-native/navigation-menu'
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
          <NavigationMenu entrance="none" viewport={false}>
            <NavigationMenuList style={looks.list}>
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
  heading: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 15,
    lineHeight: 22,
  },
})
