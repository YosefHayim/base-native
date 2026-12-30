import { usePathname, useRouter } from 'expo-router'
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { BrandWord } from 'touchmade/brand-mark'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'
import { HeaderMenu } from '@/docs/header-menu/header-menu'
import { docsColors } from '@/docs/theme/docs-colors'
import { PageThemeToggle } from '@/docs/theme/page-theme-toggle'
import { usePageTheme } from '@/docs/theme/use-page-theme'
import { useSceneWhenIdle } from '@/docs/theme/use-scene-when-idle'
import { usePartBehindButton } from '@/docs/window/use-part-behind-button'
import { WindowBox } from '@/docs/window/window-box'
import type { WindowLook } from '@/docs/window/window-look'
import {
  narrowestWindowWithList,
  narrowestWindowWithRow,
  narrowestWindowWithTopLinks,
  narrowestWindowWithWideBar,
} from '@/docs/window/window-widths'
import en from '@/en.json'
import { HoverLink } from './hover-link'
import { componentSearches } from './late-page-panels'
import { WebsiteSigns } from './website-signs'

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
  return (
    <WindowBox
      id="docs-top-bar"
      role="banner"
      style={[styles.bar, isFloating && styles.floatingBar]}
      windowLooks={barLooks}
    >
      <WindowBox
        id="docs-menu-button"
        style={[styles.menuButton, isFloating && styles.shownMenuButton]}
        windowLooks={menuButtonLooks}
      >
        <MenuButton isMenuOpen={isMenuOpen} onMenuToggle={onMenuToggle} />
      </WindowBox>

      <HoverLink href="/" hoveredStyle={null} style={styles.brand}>
        <BrandWord label={en.productName} />
      </HoverLink>

      <WindowBox
        accessibilityLabel={en.mainMenu}
        id="docs-top-links"
        role="navigation"
        style={styles.links}
        windowLooks={linksLooks}
      >
        <HeaderMenu />
      </WindowBox>

      <View style={styles.tools}>
        <SearchButton />

        <WindowBox
          id="docs-top-signs"
          style={styles.signs}
          windowLooks={signsLooks}
        >
          <WebsiteSigns />
        </WindowBox>

        <ThemeSwitcher />
      </View>
    </WindowBox>
  )
}

function SearchButton() {
  const router = useRouter()
  const pathname = usePathname()
  const lastPathname = useRef(pathname)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const { Part: ComponentSearch, openWithPart } = usePartBehindButton(
    componentSearches,
    'search',
  )

  function openSearch() {
    setIsSearchOpen(true)
  }

  // Without the search, the page of all components has a list with a filter. If
  // that is lost too, the page says so and offers another try.
  async function handleOpen() {
    const isOpened = await openWithPart(openSearch)

    // Somebody who went on to another page doesn't wait for it any more.
    if (isOpened == false && lastPathname.current == pathname) {
      router.push('/components')
    }
  }

  function handleClose() {
    setIsSearchOpen(false)
  }

  useEffect(
    function rememberPage() {
      lastPathname.current = pathname
    },
    [pathname],
  )

  const openFromKeyboard = useEffectEvent(handleOpen)

  useEffect(function listenToKeyboard() {
    if (typeof document == 'undefined') {
      return
    }

    function handleKeyDown(event: KeyboardEvent) {
      const isShortcut = (event.metaKey || event.ctrlKey) && event.key == 'k'

      if (isShortcut) {
        event.preventDefault()
        openFromKeyboard()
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
        style={styles.pressArea}
        onPress={handleOpen}
      >
        <WindowBox
          id="docs-search"
          style={styles.search}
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
            style={styles.searchWords}
            windowLooks={searchWordsLooks}
          >
            <Text style={styles.searchLabel}>{en.topSearch}</Text>
            <View style={styles.shortcut}>
              <Text style={styles.shortcutLabel}>{en.searchShortcut}</Text>
            </View>
          </WindowBox>
        </WindowBox>
      </Pressable>

      {isSearchOpen && ComponentSearch != null && (
        <ComponentSearch onClose={handleClose} />
      )}
    </>
  )
}

function ThemeSwitcher() {
  const pageTheme = usePageTheme()
  const scene = useSceneWhenIdle()
  const labels = { light: en.themeDark, dark: en.themeLight }

  return (
    <View style={styles.pressArea}>
      {scene == null && <View style={styles.themePlate} />}
      <PageThemeToggle
        label={labels[pageTheme]}
        spread={scene ?? 'none'}
        style={styles.themeToggle}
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
        id="close-list"
        style={styles.pressArea}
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
      style={styles.pressArea}
      onPress={onMenuToggle}
    >
      <Icon height={18} name="menu" width={18} />
    </Pressable>
  )
}

const styles = StyleSheet.create({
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
  // The panel of a menu finds its place in the whole header.
  links: {
    position: 'static',
    flexDirection: 'row',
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
  // The smallest phones have only just room for the logo between the signs.
  { below: narrowestWindowWithWideBar, look: { gap: 16 } },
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

// Beside the menus there is only room for the sign of the search.
const searchWordsLooks: WindowLook[] = [
  { below: narrowestWindowWithList, look: { display: 'none' } },
  { below: narrowestWindowWithTopLinks, look: { display: 'flex' } },
  { below: narrowestWindowWithRow, look: { display: 'none' } },
]

const searchSignOnly = {
  width: 36,
  paddingInline: 10,
  backgroundColor: 'transparent',
}

const searchLooks: WindowLook[] = [
  { below: narrowestWindowWithList, look: searchSignOnly },
  {
    below: narrowestWindowWithTopLinks,
    look: {
      width: 170,
      paddingInlineStart: 12,
      paddingInlineEnd: 7,
      backgroundColor: docsColors.fill,
    },
  },
  { below: narrowestWindowWithRow, look: searchSignOnly },
]
