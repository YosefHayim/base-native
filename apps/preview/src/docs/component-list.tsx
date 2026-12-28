import { usePathname } from 'expo-router'
import { useEffect, useState } from 'react'
import {
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'

import en from '../en.json'
import { docsColors } from './docs-colors'
import { type DocsGroup, docsGroups } from './docs-groups'
import { DocsNavLink, scrollListToCurrentPage } from './docs-nav-link'
import {
  closeGroup,
  openGroup,
  readListPlace,
  saveListPlace,
  useOpenGroups,
} from './open-groups'
import { WebsiteSigns } from './website-signs'
import { WindowBox } from './window-box'
import type { WindowLook } from './window-look'
import {
  listMargin,
  listWidth,
  narrowestWindowWithList,
  narrowestWindowWithTopLinks,
} from './window-widths'

const FILTER_ID = 'docs-list-filter'
const GROUPS_ID = 'docs-list-groups'

interface ComponentListProps {
  isDrawer: boolean
  isDrawerOpen: boolean
}

// All pages of the website in folding groups. It stays while pages change, and
// the group of the open page unfolds by itself.
export function ComponentList({ isDrawer, isDrawerOpen }: ComponentListProps) {
  const pathname = usePathname()
  const openTitles = useOpenGroups()
  const [typedText, setTypedText] = useState('')

  const currentTitle = findGroupTitle(pathname)
  const isFiltering = typedText.trim() != ''
  const shownGroups = filterGroups(typedText)

  useEffect(filterWithSlash, [])
  useEffect(goBackToLastPlace, [])

  useEffect(
    function openCurrentGroup() {
      if (currentTitle != null) {
        openGroup(currentTitle)
      }
    },
    [currentTitle],
  )

  function isGroupOpen(title: string) {
    if (isFiltering) {
      return true
    }

    if (openTitles == null) {
      return title == currentTitle
    }

    return openTitles.includes(title)
  }

  function clearFilter() {
    setTypedText('')
    focusFilter()
  }

  function rememberPlace(event: NativeSyntheticEvent<NativeScrollEvent>) {
    saveListPlace(event.nativeEvent.contentOffset.y)
  }

  return (
    <WindowBox
      accessibilityLabel={en.openMenu}
      id="docs-list"
      role="navigation"
      style={[
        looks.list,
        isDrawer && looks.drawer,
        isDrawer && isDrawerOpen == false && looks.closedDrawer,
      ]}
      windowLooks={isDrawerOpen ? openDrawerLooks : closedDrawerLooks}
    >
      <View style={looks.filter}>
        <Icon color="mutedForeground" height={16} name="search" width={16} />
        <TextInput
          accessibilityLabel={en.listFilter}
          autoCapitalize="none"
          autoCorrect={false}
          id={FILTER_ID}
          placeholder={en.listFilter}
          placeholderTextColor={design.mutedForeground}
          style={looks.filterInput}
          value={typedText}
          onChangeText={setTypedText}
        />
        {isFiltering == false && (
          <View aria-hidden style={looks.key}>
            <Text style={looks.keyLabel}>{en.listFilterKey}</Text>
          </View>
        )}
        {isFiltering && (
          <Pressable
            accessibilityLabel={en.listClearFilter}
            role="button"
            style={looks.clear}
            onPress={clearFilter}
          >
            <Icon height={14} name="close" width={14} />
          </Pressable>
        )}
      </View>

      <ScrollView
        contentContainerStyle={looks.groups}
        id={GROUPS_ID}
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={100}
        style={looks.groupsPlace}
        onScroll={rememberPlace}
      >
        {shownGroups.length == 0 && (
          <Text style={looks.empty}>{en.listNothingFound}</Text>
        )}

        {shownGroups.map(function showGroup(group) {
          return (
            <ListGroup
              key={group.title}
              group={group}
              isOpen={isGroupOpen(group.title)}
            />
          )
        })}
      </ScrollView>

      <WindowBox
        id="docs-drawer-links"
        style={looks.drawerEnd}
        windowLooks={drawerEndLooks}
      >
        <WebsiteSigns />
      </WindowBox>
    </WindowBox>
  )
}

interface ListGroupProps {
  group: DocsGroup
  isOpen: boolean
}

function ListGroup({ group, isOpen }: ListGroupProps) {
  const [isHovered, setIsHovered] = useState(false)

  // On the web the links are always there, so a search engine finds them all.
  const hasLinks = isOpen || Platform.OS == 'web'

  function toggle() {
    if (isOpen) {
      closeGroup(group.title)

      return
    }

    openGroup(group.title)
  }

  return (
    <View>
      <Pressable
        aria-expanded={isOpen}
        role="button"
        style={[looks.groupTitle, isHovered && looks.hoveredTitle]}
        onHoverIn={function showHover() {
          setIsHovered(true)
        }}
        onHoverOut={function hideHover() {
          setIsHovered(false)
        }}
        onPress={toggle}
      >
        <View testID="group-arrow">
          <Icon height={14} name="chevron-right" width={14} />
        </View>
        <Text style={looks.groupLabel}>{group.title}</Text>
        <Text style={looks.groupCount}>{group.links.length}</Text>
      </Pressable>

      <View accessibilityLabel={group.title} role="group">
        <View style={looks.foldingPart}>
          <View style={looks.links} testID="group-links">
            {hasLinks &&
              group.links.map(function showLink(link) {
                return <DocsNavLink key={link.href} link={link} />
              })}
          </View>
        </View>
      </View>
    </View>
  )
}

function findGroupTitle(pathname: string) {
  const currentGroup = docsGroups.find(function hasPage(group) {
    return group.links.some(function leadsThere(link) {
      return link.href == pathname
    })
  })

  return currentGroup?.title
}

function filterGroups(typedText: string): DocsGroup[] {
  const searchedText = typedText.trim().toLowerCase()

  const filteredGroups = docsGroups.map(function filterLinks(group) {
    const links = group.links.filter(function mentionsText(link) {
      return link.label.toLowerCase().includes(searchedText)
    })

    return { ...group, links }
  })

  return filteredGroups.filter(function hasLinks(group) {
    return group.links.length > 0
  })
}

function focusFilter() {
  if (typeof document != 'undefined') {
    document.getElementById(FILTER_ID)?.focus()
  }
}

export function isTyping(event: KeyboardEvent) {
  const { target } = event

  if (target instanceof HTMLElement == false) {
    return false
  }

  return (
    target.isContentEditable || ['INPUT', 'TEXTAREA'].includes(target.tagName)
  )
}

function filterWithSlash() {
  if (typeof document == 'undefined') {
    return
  }

  function handleKey(event: KeyboardEvent) {
    if (event.key == '/' && isTyping(event) == false) {
      event.preventDefault()
      focusFilter()
    }
  }

  document.addEventListener('keydown', handleKey)

  return function stopListening() {
    document.removeEventListener('keydown', handleKey)
  }
}

function goBackToLastPlace() {
  if (typeof document == 'undefined') {
    return
  }

  const lastPlace = readListPlace()
  const groups = document.getElementById(GROUPS_ID)

  if (lastPlace != null && groups != null) {
    groups.scrollTop = lastPlace
  }

  scrollListToCurrentPage()
}

const looks = StyleSheet.create({
  list: {
    position: 'absolute',
    top: listMargin,
    bottom: listMargin,
    start: listMargin,
    zIndex: 20,
    width: listWidth,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 18,
    borderCurve: 'continuous',
    backgroundColor: docsColors.surface,
    boxShadow: docsColors.sheetShadow,
  },
  drawer: {
    top: 12,
    width: 320,
    maxWidth: '92%',
    boxShadow: docsColors.floatShadow,
  },
  closedDrawer: {
    display: 'none',
  },
  filter: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingStart: 16,
    paddingEnd: 10,
    borderBottomWidth: 1,
    borderBottomColor: docsColors.hairline,
  },
  filterInput: {
    flex: 1,
    minWidth: 0,
    height: 46,
    color: design.foreground,
    fontSize: 14,
  },
  key: {
    minWidth: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
    backgroundColor: docsColors.fill,
  },
  keyLabel: {
    color: design.mutedForeground,
    fontSize: 11,
    fontWeight: '500',
  },
  clear: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: docsColors.fill,
  },
  groupsPlace: {
    flex: 1,
  },
  groups: {
    gap: 4,
    padding: 10,
    paddingBottom: 36,
  },
  empty: {
    paddingHorizontal: 12,
    paddingVertical: 24,
    color: design.mutedForeground,
    fontSize: 14,
    textAlign: 'center',
  },
  groupTitle: {
    height: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingStart: 8,
    paddingEnd: 10,
    borderRadius: 10,
  },
  hoveredTitle: {
    backgroundColor: docsColors.fill,
  },
  groupLabel: {
    flex: 1,
    color: design.foreground,
    fontSize: 13,
    fontWeight: '600',
  },
  groupCount: {
    color: design.mutedForeground,
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  foldingPart: {
    minHeight: 0,
    overflow: 'hidden',
  },
  // The line at the start is as long as the entries, and no plate touches
  // another one.
  links: {
    gap: 3,
    marginTop: 6,
    marginBottom: 12,
    marginStart: 15,
    paddingStart: 8,
    borderStartWidth: 1,
    borderStartColor: docsColors.hairline,
  },
  drawerEnd: {
    display: 'none',
    alignItems: 'flex-end',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderTopWidth: 1,
    borderTopColor: docsColors.hairline,
  },
})

const openDrawerLooks: WindowLook[] = [
  {
    below: narrowestWindowWithList,
    look: {
      top: 12,
      width: 320,
      maxWidth: '92%',
      boxShadow: docsColors.floatShadow,
    },
  },
]

// The drawer slides away. Its rules also hide it from the keyboard.
const closedDrawerLooks: WindowLook[] = [
  {
    below: narrowestWindowWithList,
    look: { ...slideAway(), top: 12, width: 320, maxWidth: '92%' },
  },
]

function slideAway(): WindowLook['look'] {
  if (Platform.OS == 'web') {
    return { opacity: 0, visibility: 'hidden', transform: 'translateX(-24px)' }
  }

  return { display: 'none' }
}

const drawerEndLooks: WindowLook[] = [
  { below: narrowestWindowWithTopLinks, look: { display: 'flex' } },
]
