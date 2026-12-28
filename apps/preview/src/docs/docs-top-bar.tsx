import { type Href, usePathname } from 'expo-router'
import { useEffect, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { BrandWord } from 'touchmade/brand-mark'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'

import en from '../en.json'
import { ActionLink } from './action-link'
import { ComponentSearch } from './component-search'
import { docsColors } from './docs-colors'
import { githubUrl } from './docs-urls'
import { HoverLink } from './hover-link'
import { PageThemeToggle } from './page-theme-toggle'
import { usePageTheme } from './use-page-theme'
import { useSceneWhenIdle } from './use-scene-when-idle'
import { WindowBox } from './window-box'
import type { WindowLook } from './window-look'
import { narrowestWindowWithMenu } from './window-widths'

export const topBarHeight = 64

const iconSide = 16
const narrowestWindowWithStartLink = 600

interface DocsTopBarProps {
  // Over the page, which then scrolls behind it.
  isFloating: boolean
  isMenuOpen: boolean
  onMenuToggle: () => void
}

interface TopLinkProps {
  href: Href
  label: string
  isCurrent: boolean
}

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
      <HoverLink href="/" hoveredStyle={null} style={looks.brand}>
        <BrandWord label={en.productName} />
      </HoverLink>

      <WindowBox
        accessibilityLabel={en.mainMenu}
        id="docs-top-links"
        role="navigation"
        style={looks.links}
        windowLooks={onlyWideLooks}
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
          label={en.topDocsLink}
        />
        <TopLink href={githubUrl} isCurrent={false} label={en.topGithubLink} />
      </WindowBox>

      <View style={looks.tools}>
        <SearchButton />
        <ThemeSwitcher />

        <WindowBox
          id="docs-start-link"
          style={looks.startLink}
          windowLooks={startLinkLooks}
        >
          <ActionLink
            href="/getting-started"
            label={en.topStartLink}
            size="sm"
          />
        </WindowBox>

        <WindowBox
          id="docs-menu-button"
          style={looks.menuButton}
          windowLooks={onlyNarrowLooks}
        >
          <MenuButton isMenuOpen={isMenuOpen} onMenuToggle={onMenuToggle} />
        </WindowBox>
      </View>
    </WindowBox>
  )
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
        <View style={[looks.plate, looks.search]}>
          <Icon
            color="mutedForeground"
            height={iconSide}
            name="search"
            width={iconSide}
          />
          <WindowBox
            id="docs-search-words"
            style={looks.searchWords}
            windowLooks={onlyWideLooks}
          >
            <Text style={looks.searchLabel}>{en.topSearch}</Text>
            <View style={looks.shortcut}>
              <Text style={looks.shortcutLabel}>{en.searchShortcut}</Text>
            </View>
          </WindowBox>
        </View>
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
        <View style={looks.plate}>
          <Icon height={iconSide} name="close" width={iconSide} />
        </View>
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
      <View style={looks.plate}>
        <Icon height={iconSide} name="menu" width={iconSide} />
      </View>
    </Pressable>
  )
}

const looks = StyleSheet.create({
  bar: {
    height: topBarHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 32,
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
    zIndex: 20,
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
    gap: 4,
  },
  link: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 8,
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
  // What a finger can press is larger than the plate it sees.
  pressArea: {
    minWidth: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plate: {
    minWidth: 36,
    marginHorizontal: 4,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: docsColors.fill,
  },
  search: {
    flexDirection: 'row',
    paddingHorizontal: 10,
  },
  searchWords: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 28,
    marginStart: 8,
  },
  searchLabel: {
    color: design.mutedForeground,
    fontSize: 14,
  },
  shortcut: {
    marginEnd: -2,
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
  startLink: {
    flexDirection: 'row',
    marginStart: 4,
  },
  menuButton: {
    display: 'none',
    marginEnd: -4,
  },
})

const barLooks: WindowLook[] = [
  { below: narrowestWindowWithMenu, look: { gap: 12, paddingInline: 16 } },
]

const onlyWideLooks: WindowLook[] = [
  { below: narrowestWindowWithMenu, look: { display: 'none' } },
]

const onlyNarrowLooks: WindowLook[] = [
  { below: narrowestWindowWithMenu, look: { display: 'flex' } },
]

const startLinkLooks: WindowLook[] = [
  { below: narrowestWindowWithStartLink, look: { display: 'none' } },
]
