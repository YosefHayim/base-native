import { usePathname } from 'expo-router'
import { Icon } from 'touchmade/icon'

import copy from '@/copy/site-header.json'

import { MenuWord } from './menu-word'
import { isMenuOfPage, menus, plainWords } from './menus'
import { useHeaderMenu } from './use-header-menu'

// Four words share one panel, which glides from word to word. It follows the
// pattern for a disclosure menu whose words are links themselves:
// https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation-hybrid/
export function HeaderMenu() {
  const pathname = usePathname()
  const { menu, panels, pressButton } = useHeaderMenu()

  return (
    <div id="header-menu">
      <div
        data-gliding={menu.isGliding}
        data-open={menu.isOpen && panels != null}
        id="menu-plate"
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
              word={shownMenu}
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
              data-open={isOpen}
              id={`menu-panel-${name}`}
            >
              {Panel != null && menu.name == name && <Panel />}
            </section>
          </div>
        )
      })}

      {plainWords.map(function showPlainWord(word) {
        return (
          <div
            key={word.name}
            className="menu-item"
            id={`menu-item-${word.name}`}
          >
            <MenuWord isCurrent={pathname == word.href} word={word} />
          </div>
        )
      })}
    </div>
  )
}
