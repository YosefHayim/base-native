import { BrandMark } from 'base-native/brand-mark'
import { Icon } from 'base-native/icon'
import { theme } from 'base-native/theme'
import { ThemeToggle } from 'base-native/theme-toggle'
import { type Href, usePathname } from 'expo-router'
import { useEffect, useState, useSyncExternalStore } from 'react'
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native'

import en from '../en.json'
import { ComponentSearch } from './component-search'
import { docsColors } from './docs-colors'
import { githubUrl } from './docs-urls'
import { HoverLink } from './hover-link'
import {
  readBuiltPageTheme,
  readThemeMode,
  storeThemeMode,
  subscribeToTheme,
} from './theme-document'
import { narrowestWindowWithMenu } from './window-widths'

const iconSide = 16

interface DocsTopBarProps {
  isMenuOpen: boolean
  onMenuToggle: () => void
}

interface TopLinkProps {
  href: Href
  label: string
  isCurrent: boolean
}

export function DocsTopBar({ isMenuOpen, onMenuToggle }: DocsTopBarProps) {
  const [isSearchOpen, setIsSearchOpen] = useState(false)

  const pathname = usePathname()
  const viewport = useWindowDimensions()
  const isNarrow = viewport.width < narrowestWindowWithMenu
  const isWide = isNarrow == false

  function handleSearchOpen() {
    setIsSearchOpen(true)
  }

  function handleSearchClose() {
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
    <View role="banner" style={[looks.bar, isNarrow && looks.narrowBar]}>
      <HoverLink href="/" hoveredStyle={null} style={looks.brand}>
        <BrandMark />
        <Text style={looks.brandName}>{en.productName}</Text>
      </HoverLink>

      {isWide && (
        <View
          accessibilityLabel={en.mainMenu}
          role="navigation"
          style={looks.links}
        >
          <TopLink
            href="/getting-started"
            isCurrent={pathname == '/getting-started'}
            label={en.gettingStartedLink}
          />
          <TopLink
            href="/components"
            isCurrent={pathname.startsWith('/components')}
            label={en.topComponentsLink}
          />
          <TopLink
            href="/theme"
            isCurrent={pathname == '/theme'}
            label={en.themeLink}
          />
          <TopLink
            href={githubUrl}
            isCurrent={false}
            label={en.topGithubLink}
          />
        </View>
      )}

      <View style={looks.tools}>
        <Pressable
          accessibilityLabel={en.searchButton}
          accessibilityRole="button"
          style={[looks.search, isNarrow && looks.squareButton]}
          onPress={handleSearchOpen}
        >
          <Icon
            color="mutedForeground"
            height={iconSide}
            name="search"
            width={iconSide}
          />
          {isWide && <Text style={looks.searchLabel}>{en.searchButton}</Text>}
          {isWide && <Text style={looks.shortcut}>{en.searchShortcut}</Text>}
        </Pressable>

        <ThemeSwitcher />

        {isNarrow && (
          <MenuButton isMenuOpen={isMenuOpen} onMenuToggle={onMenuToggle} />
        )}
      </View>

      {isSearchOpen && <ComponentSearch onClose={handleSearchClose} />}
    </View>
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

function ThemeSwitcher() {
  const themeMode = useSyncExternalStore(
    subscribeToTheme,
    readThemeMode,
    readBuiltPageTheme,
  )

  const labels = { light: en.themeDark, dark: en.themeLight }

  return (
    <ThemeToggle
      label={labels[themeMode]}
      colorMode={themeMode}
      onColorModeChange={storeThemeMode}
    />
  )
}

function MenuButton({ isMenuOpen, onMenuToggle }: DocsTopBarProps) {
  if (isMenuOpen) {
    return (
      <Pressable
        accessibilityLabel={en.closeMenu}
        accessibilityRole="button"
        aria-expanded={true}
        style={looks.squareButton}
        onPress={onMenuToggle}
      >
        <Icon height={iconSide} name="close" width={iconSide} />
      </Pressable>
    )
  }

  return (
    <Pressable
      accessibilityLabel={en.openMenu}
      accessibilityRole="button"
      aria-expanded={false}
      style={looks.squareButton}
      onPress={onMenuToggle}
    >
      <Icon height={iconSide} name="menu" width={iconSide} />
    </Pressable>
  )
}

const looks = StyleSheet.create({
  bar: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 28,
    paddingHorizontal: 24,
    borderBottomWidth: 1,
    borderBottomColor: docsColors.hairline,
    backgroundColor: theme.background,
  },
  narrowBar: {
    paddingHorizontal: 20,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandName: {
    color: theme.foreground,
    fontSize: theme.bodySize,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  links: {
    flexDirection: 'row',
    gap: 4,
  },
  link: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: theme.radiusMedium,
  },
  hoveredLink: {
    backgroundColor: theme.accent,
  },
  linkLabel: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  currentLinkLabel: {
    color: theme.foreground,
  },
  tools: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginStart: 'auto',
  },
  search: {
    width: 220,
    height: theme.controlHeightSmall,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.background,
  },
  squareButton: {
    width: theme.controlHeightSmall,
    height: theme.controlHeightSmall,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 0,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.background,
  },
  searchLabel: {
    flex: 1,
    color: theme.mutedForeground,
    fontSize: 13,
  },
  shortcut: {
    color: theme.mutedForeground,
    fontSize: 12,
  },
})
