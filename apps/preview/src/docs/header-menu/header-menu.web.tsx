import { usePathname } from 'expo-router'
import { Icon } from 'touchmade/icon'

import copy from '@/copy/site-header.json'

import { MenuWord } from './menu-word'
import { isMenuOfPage, menus } from './menus'
import { HEADER_MENU_ID, useHeaderMenu } from './use-header-menu'

// Four words with one panel, which glides from word to word. It follows the
// pattern for a disclosure menu whose words are links themselves:
// https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation-hybrid/
export function HeaderMenu() {
  const pathname = usePathname()
  const { menu, panels, place, pressButton } = useHeaderMenu()

  const isShown = menu.isOpen && place != null

  return (
    <div id={HEADER_MENU_ID}>
      <div
        className="menu-plate"
        data-gliding={menu.isGliding}
        data-open={isShown}
        style={{
          width: place?.width,
          height: place?.height,
          transform: `translateX(${place?.left ?? 0}px)`,
        }}
      />

      {menus.map(function showMenu(shownMenu) {
        const { name, label } = shownMenu
        const isOpen = menu.isOpen && menu.name == name
        const Panel = panels?.[name]

        return (
          <div
            key={name}
            className="menu-item"
            data-open={isOpen}
            id={`menu-item-${name}`}
          >
            <MenuWord
              isCurrent={isMenuOfPage(shownMenu, pathname)}
              menu={shownMenu}
            />
            <button
              aria-controls={`menu-panel-${name}`}
              aria-expanded={isOpen}
              aria-label={copy.openMenu.replace('{name}', label)}
              className="menu-button"
              id={`menu-button-${name}`}
              type="button"
              onClick={function handlePress() {
                pressButton(name)
              }}
            >
              <Icon
                color="mutedForeground"
                height={14}
                name="chevron-down"
                width={14}
              />
            </button>
            <section
              aria-label={label}
              className="menu-panel"
              data-gliding={menu.isGliding}
              data-open={isOpen}
              id={`menu-panel-${name}`}
              style={{ left: place?.left, width: place?.width }}
            >
              {Panel != null && menu.name == name && <Panel />}
            </section>
          </div>
        )
      })}
    </div>
  )
}
