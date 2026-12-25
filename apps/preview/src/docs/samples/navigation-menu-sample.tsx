import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuTrigger,
} from 'base-native/navigation-menu'

export function NavigationMenuSample() {
  return (
    <NavigationMenu entrance="none">
      <NavigationMenuList>
        <NavigationMenuItem value="guides">
          <NavigationMenuTrigger>{guidesTitle}</NavigationMenuTrigger>
        </NavigationMenuItem>

        <NavigationMenuItem value="parts">
          <NavigationMenuTrigger>{partsTitle}</NavigationMenuTrigger>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  )
}

const guidesTitle = 'Guides'
const partsTitle = 'Parts'
