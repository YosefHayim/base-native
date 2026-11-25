import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuTrigger,
} from 'base-native/navigation-menu'
import { theme } from 'base-native/theme'

import copy from '@/copy/navigation-menu.json'

import { FittedSample } from './sample-frame'

interface MenuSectionCopy {
  sectionName: string
  title: string
}

export function NavigationMenuSample() {
  return (
    <FittedSample
      sampleHeight={navigationSampleHeight}
      sampleWidth={navigationSampleWidth}
    >
      <NavigationMenu entrance="none">
        <NavigationMenuList>
          {menuSections.map(showMenuSection)}
        </NavigationMenuList>
      </NavigationMenu>
    </FittedSample>
  )
}

// A 14px label is about 8px wide per letter, plus the trigger padding and mark.
const labelCharWidth = 8
const chevronWidth = theme.labelSize
const gettingStartedWidth =
  copy.gettingStarted.length * labelCharWidth +
  theme.buttonPaddingHorizontal * 2 +
  theme.actionGap +
  chevronWidth
const componentsWidth =
  copy.components.length * labelCharWidth +
  theme.buttonPaddingHorizontal * 2 +
  theme.actionGap +
  chevronWidth
const navigationSampleWidth =
  gettingStartedWidth + componentsWidth + theme.actionGap
const navigationSampleHeight = theme.controlHeight

function showMenuSection(section: MenuSectionCopy) {
  return (
    <NavigationMenuItem key={section.sectionName} value={section.sectionName}>
      <NavigationMenuTrigger>{section.title}</NavigationMenuTrigger>
    </NavigationMenuItem>
  )
}

const menuSections: readonly MenuSectionCopy[] = [
  { sectionName: 'getting-started', title: copy.gettingStarted },
  { sectionName: 'components', title: copy.components },
]
