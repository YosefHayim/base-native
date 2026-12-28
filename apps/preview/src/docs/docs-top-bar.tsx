import { type Href, usePathname } from 'expo-router'
import { useEffect, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { BrandWord } from 'touchmade/brand-mark'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'

import en from '../en.json'
import { ComponentSearch } from './component-search'
import { docsColors } from './docs-colors'
import { HoverLink } from './hover-link'
import { PageThemeToggle } from './page-theme-toggle'
import { usePageTheme } from './use-page-theme'
import { useSceneWhenIdle } from './use-scene-when-idle'
import { WebsiteSigns } from './website-signs'
import { WindowBox } from './window-box'
import type { WindowLook } from './window-look'
import {
  narrowestWindowWithList,
  narrowestWindowWithRow,
  narrowestWindowWithTopLinks,
} from './window-widths'

export const topBarHeight = 60

const iconSide = 16

interface DocsTopBarProps {
  // Over the page, which then scrolls behind it. Its list is a drawer at every
  // width.
  isFloating: boolean
  isMenuOpen: boolean
  onMenuToggle: () => void
}

// The one header of the whole website.
export function DocsTopBar({
  isFloating,
  isMenuOpen,
  onMenuToggle,
}: DocsTopBarProps) {
  const pathname = usePathname()

  return (
    <WindowBox
      id="docs-top-bar"
      role="banner"
      style={[looks.bar, isFloating && looks.floatingBar]}
      windowLooks={barLooks}
    >
      <WindowBox
        id="docs-menu-button"
        style={[looks.menuButton, isFloating && looks.shownMenuButton]}
        windowLooks={menuButtonLooks}
      >
        <MenuButton isMenuOpen={isMenuOpen} onMenuToggle={onMenuToggle} />
      </WindowBox>

      <HoverLink href="/" hoveredStyle={null} style={looks.brand}>
        <BrandWord label={en.productName} />
      </HoverLink>

      <WindowBox
        accessibilityLabel={en.mainMenu}
        id="docs-top-links"
        role="navigation"
        style={looks.links}
        windowLooks={linksLooks}
      >
        <TopLink
          href="/components"
          isCurrent={
            pathname.startsWith('/components') && pathname != '/components/icon'
          }
          label={en.topComponentsLink}
        />
        <TopLink
          href="/design"
          isCurrent={pathname == '/design'}
          label={en.designLink}
        />
        <TopLink
          href="/components/icon"
          isCurrent={pathname == '/components/icon'}
          label={en.topIconsLink}
        />
        <TopLink
          href="/getting-started"
          isCurrent={pathname == '/getting-started'}
          label={en.topStartLink}
        />
      </WindowBox>

      <View style={looks.tools}>
        <SearchButton />

        <WindowBox
          id="docs-top-signs"
          style={looks.signs}
          windowLooks={signsLooks}
        >
          <WebsiteSigns />
        </WindowBox>

        <ThemeSwitcher />
      </View>
    </WindowBox>
  )
}

interface TopLinkProps {
  href: Href
  label: string
  isCurrent: boolean
}

function TopLink({ href, label, isCurrent }: TopLinkProps) {
  return (
    <HoverLink href={href} hoveredStyle={looks.hoveredLink} style={looks.link}>
      <Text style={[looks.linkLabel, isCurrent && looks.currentLinkLabel]}>
        {label}
      </Text>
    </HoverLink>
  )
}

function SearchButton() {
  const [isSearchOpen, setIsSearchOpen] = useState(false)

  function handleOpen() {
    setIsSearchOpen(true)
  }

  function handleClose() {
    setIsSearchOpen(false)
  }

  useEffect(function openSearchFromKeyboard() {
    if (typeof document == 'undefined') {
      return
    }

    function handleKeyDown(event: KeyboardEvent) {
      const isShortcut = (event.metaKey || event.ctrlKey) && event.key == 'k'

      if (isShortcut) {
        event.preventDefault()
        setIsSearchOpen(true)
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return function stopListening() {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  return (
    <>
      <Pressable
        accessibilityLabel={en.searchButton}
        accessibilityRole="button"
        style={looks.pressArea}
        onPress={handleOpen}
      >
        <WindowBox
          id="docs-search"
          style={looks.search}
          windowLooks={searchLooks}
        >
          <Icon
            color="mutedForeground"
            height={iconSide}
            name="search"
            width={iconSide}
          />
          <WindowBox
            id="docs-search-words"
            style={looks.searchWords}
            windowLooks={onlyInRowLooks}
          >
            <Text style={looks.searchLabel}>{en.topSearch}</Text>
            <View style={looks.shortcut}>
              <Text style={looks.shortcutLabel}>{en.searchShortcut}</Text>
            </View>
          </WindowBox>
        </WindowBox>
      </Pressable>

      {isSearchOpen && <ComponentSearch onClose={handleClose} />}
    </>
  )
}

function ThemeSwitcher() {
  const pageTheme = usePageTheme()
  const scene = useSceneWhenIdle()
  const labels = { light: en.themeDark, dark: en.themeLight }

  return (
    <View style={looks.pressArea}>
      {scene == null && <View style={looks.themePlate} />}
      <PageThemeToggle
        label={labels[pageTheme]}
        spread={scene ?? 'none'}
        style={looks.themeToggle}
      />
    </View>
  )
}

interface MenuButtonProps {
  isMenuOpen: boolean
  onMenuToggle: () => void
}

function MenuButton({ isMenuOpen, onMenuToggle }: MenuButtonProps) {
  if (isMenuOpen) {
    return (
      <Pressable
        accessibilityLabel={en.closeMenu}
        accessibilityRole="button"
        aria-expanded={true}
        style={looks.pressArea}
        onPress={onMenuToggle}
      >
        <Icon height={18} name="close" width={18} />
      </Pressable>
    )
  }

  return (
    <Pressable
      accessibilityLabel={en.openMenu}
      accessibilityRole="button"
      aria-expanded={false}
      style={looks.pressArea}
      onPress={onMenuToggle}
    >
      <Icon height={18} name="menu" width={18} />
    </Pressable>
  )
}

const looks = StyleSheet.create({
  bar: {
    height: topBarHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 28,
    // Over the list, so the names of the signs show below them.
    zIndex: 30,
    paddingHorizontal: 28,
    borderBottomWidth: 1,
    borderBottomColor: docsColors.hairline,
    backgroundColor: design.background,
  },
  floatingBar: {
    position: 'absolute',
    top: 0,
    start: 0,
    end: 0,
    borderBottomWidth: 0,
    backgroundColor: docsColors.seeThroughPage,
  },
  brand: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  links: {
    flexDirection: 'row',
    gap: 2,
  },
  link: {
    height: 44,
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  hoveredLink: {
    backgroundColor: docsColors.fill,
  },
  linkLabel: {
    color: design.mutedForeground,
    fontSize: 14,
    fontWeight: '500',
  },
  currentLinkLabel: {
    color: design.foreground,
  },
  tools: {
    flexDirection: 'row',
    alignItems: 'center',
    marginStart: 'auto',
  },
  signs: {
    flexDirection: 'row',
    marginStart: 6,
  },
  // What a finger can press is larger than the plate it sees.
  pressArea: {
    minWidth: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  search: {
    width: 220,
    height: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingStart: 12,
    paddingEnd: 7,
    borderRadius: 10,
    borderCurve: 'continuous',
    backgroundColor: docsColors.fill,
  },
  searchWords: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  searchLabel: {
    color: design.mutedForeground,
    fontSize: 14,
  },
  shortcut: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: docsColors.surface,
  },
  shortcutLabel: {
    color: design.mutedForeground,
    fontSize: 11,
    fontWeight: '500',
  },
  // The button of the skeleton, until the skeleton itself is there.
  themePlate: {
    position: 'absolute',
    width: 37.5,
    height: 37.5,
    borderWidth: 1.5,
    borderRadius: 18.75,
    borderColor: design.switchTrack,
    backgroundColor: design.background,
  },
  themeToggle: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderWidth: 0,
    backgroundColor: design.transparent,
  },
  menuButton: {
    display: 'none',
    marginStart: -14,
    marginEnd: -16,
  },
  shownMenuButton: {
    display: 'flex',
  },
})

const barLooks: WindowLook[] = [
  { below: narrowestWindowWithRow, look: { gap: 20, paddingInline: 16 } },
]

const linksLooks: WindowLook[] = [
  { below: narrowestWindowWithTopLinks, look: { display: 'none' } },
]

const menuButtonLooks: WindowLook[] = [
  { below: narrowestWindowWithList, look: { display: 'flex' } },
]

const signsLooks: WindowLook[] = [
  { below: narrowestWindowWithRow, look: { display: 'none' } },
]

const onlyInRowLooks: WindowLook[] = [
  { below: narrowestWindowWithRow, look: { display: 'none' } },
]

const searchLooks: WindowLook[] = [
  // The five links beside it need the room.
  { below: narrowestWindowWithList, look: { width: 150 } },
  { below: narrowestWindowWithTopLinks, look: { width: 170 } },
  {
    below: narrowestWindowWithRow,
    look: { width: 36, paddingInline: 10, backgroundColor: 'transparent' },
  },
]
