import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from 'touchmade/navigation-menu'

import copy from '@/copy/navigation-menu.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const navigationMenuPlayground = createPlayground({
  control: NavigationMenu,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/navigation-menu': {
      NavigationMenu,
      NavigationMenuContent,
      NavigationMenuItem,
      NavigationMenuLink,
      NavigationMenuList,
      NavigationMenuTrigger,
    },
  },
  start: (
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem value="visit">
          <NavigationMenuTrigger>{copy.showcaseVisit}</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuLink>{copy.showcaseHours}</NavigationMenuLink>
            <NavigationMenuLink>{copy.showcaseTickets}</NavigationMenuLink>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem value="exhibitions">
          <NavigationMenuTrigger>{copy.showcaseShows}</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuLink>{copy.showcaseMaps}</NavigationMenuLink>
            <NavigationMenuLink>{copy.showcaseGlass}</NavigationMenuLink>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  ),
  isWide: true,
})
