import { guideLinks } from '@/docs/shell/docs-groups'
import en from '@/en.json'

export type MenuName = 'components' | 'design' | 'icons' | 'start'

export interface Menu {
  name: MenuName
  label: string
  href: '/components' | '/design' | '/components/icon' | '/getting-started'
  panelWidth: number
}

export const menus: readonly Menu[] = [
  {
    name: 'components',
    label: en.topComponentsLink,
    href: '/components',
    panelWidth: 960,
  },
  { name: 'design', label: en.designLink, href: '/design', panelWidth: 664 },
  {
    name: 'icons',
    label: en.topIconsLink,
    href: '/components/icon',
    panelWidth: 664,
  },
  {
    name: 'start',
    label: en.topStartLink,
    href: '/getting-started',
    panelWidth: 664,
  },
]

// The last word of the header is a link without a panel.
export const pricingWord = { label: en.pricingLink, href: '/pricing' } as const

// The page of the icons belongs to "Icons", all other components to
// "Components".
export function isMenuOfPage(menu: Menu, pathname: string) {
  if (menu.name == 'components') {
    return pathname.startsWith('/components') && pathname != '/components/icon'
  }

  if (menu.name == 'start') {
    return guideLinks.some(function leadsHere(guide) {
      return guide.href == pathname
    })
  }

  return pathname == menu.href
}
