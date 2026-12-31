import { usePathname } from 'expo-router'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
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
import { isNamed } from '@/docs/catalogue/search-words'
import { GroupSign } from '@/docs/header-menu/group-sign'
import { foldGroup, ListLiquid } from '@/docs/list-liquid/list-liquid'
import { docsColors } from '@/docs/theme/docs-colors'
import { isForThePage } from '@/docs/window/page-keys'
import { WindowBox } from '@/docs/window/window-box'
import type { WindowLook } from '@/docs/window/window-look'
import {
  listMargin,
  listWidth,
  narrowestWindowWithList,
  narrowestWindowWithTopLinks,
} from '@/docs/window/window-widths'
import en from '@/en.json'
import { useEmptySearchCount } from '@/statistics/use-empty-search-count'
import { type DocsGroup, docsGroups } from './docs-groups'
import { DocsNavLink, scrollListToCurrentPage } from './docs-nav-link'
import { createFilterWait } from './filter-wait'
import {
  CLOSE_LIST_ID,
  closeList,
  hasListColumn,
  isListClosed,
  openList,
} from './list-choice'
import { listVisitor } from './list-visitor'
import {
  closeGroup,
  openGroup,
  readListPlace,
  saveListPlace,
  useOpenGroups,
} from './open-groups'
import { WebsiteSigns } from './website-signs'

const FILTER_ID = 'docs-list-filter'
const GROUPS_ID = 'docs-list-groups'

export interface ComponentListProps {
  isDrawer: boolean
  isDrawerOpen: boolean
}

// All pages of the website in folding groups. It stays while pages change, and
// the group of the open page unfolds by itself.
export function ComponentList({ isDrawer, isDrawerOpen }: ComponentListProps) {
  const pathname = usePathname()
  const openTitles = useOpenGroups()
  const [typedText, setTypedText] = useState('')
  const [filterText, setFilterText] = useState('')
  const [filterWait] = useState(function createOnce() {
    return createFilterWait(setFilterText)
  })

  const currentTitle = findGroupTitle(pathname)
  const shownGroups = filterGroups(filterText)

  useEmptySearchCount(shownGroups.length == 0)
  useEffect(filterWithSlash, [])
  useEffect(moveWithArrows, [])
  useEffect(goBackToLastPlace, [])
  useEffect(followVisitor, [])
  useEffect(
    function tellDrawerRules() {
      if (typeof document == 'undefined') {
        return
      }

      const list = document.getElementById('docs-list')

      list?.setAttribute('data-floating', String(isDrawer))
      list?.setAttribute('data-drawer', 'shut')

      if (isDrawerOpen) {
        list?.setAttribute('data-drawer', 'open')
      }
    },
    [isDrawer, isDrawerOpen],
  )
  useEffect(
    function stopWaitingWithTheList() {
      return filterWait.stop
    },
    [filterWait],
  )

  useEffect(
    function openCurrentGroup() {
      if (currentTitle != null) {
        openGroup(currentTitle)
      }
    },
    [currentTitle],
  )

  function isGroupOpen(title: string) {
    if (filterText != '') {
      return true
    }

    if (openTitles == null) {
      return title == currentTitle
    }

    return openTitles.includes(title)
  }

  function typeFilter(nextText: string) {
    setTypedText(nextText)
    filterWait.type(nextText)
  }

  function clearFilter() {
    typeFilter('')
    focusFilter()
  }

  function filterAtOnce() {
    filterWait.filterNow(typedText.trim())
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
        styles.list,
        isDrawer && styles.drawer,
        isDrawer && isDrawerOpen == false && styles.closedDrawer,
      ]}
      windowLooks={isDrawerOpen ? openDrawerLooks : closedDrawerLooks}
    >
      <View style={styles.filter}>
        <Icon color="mutedForeground" height={16} name="search" width={16} />
        <TextInput
          accessibilityLabel={en.listFilter}
          autoCapitalize="none"
          autoCorrect={false}
          id={FILTER_ID}
          placeholder={en.listFilter}
          placeholderTextColor={design.mutedForeground}
          style={styles.filterInput}
          submitBehavior="submit"
          value={typedText}
          onChangeText={typeFilter}
          onSubmitEditing={filterAtOnce}
        />
        {typedText == '' && (
          <View aria-hidden style={styles.key}>
            <Text style={styles.keyLabel}>{en.listFilterKey}</Text>
          </View>
        )}
        <Pressable
          accessibilityLabel={en.listClose}
          id={CLOSE_LIST_ID}
          role="button"
          style={styles.close}
          onPress={closeList}
        >
          <Icon
            color="mutedForeground"
            height={16}
            name="chevron-left"
            width={16}
          />
        </Pressable>
        {typedText != '' && (
          <Pressable
            accessibilityLabel={en.listClearFilter}
            role="button"
            style={styles.clear}
            onPress={clearFilter}
          >
            <Icon height={14} name="close" width={14} />
          </Pressable>
        )}
      </View>

      <ScrollView
        contentContainerStyle={styles.groups}
        id={GROUPS_ID}
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={100}
        style={styles.groupsPlace}
        onScroll={rememberPlace}
      >
        <ListLiquid />

        {shownGroups.length == 0 && (
          <Text style={styles.empty}>{en.listNothingFound}</Text>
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
        style={styles.drawerEnd}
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
  const isPressed = useRef(false)
  const [hasBeenOpen, setHasBeenOpen] = useState(isOpen)

  // On the web the links are always there, so a search engine finds them all.
  const hasLinks = isOpen || Platform.OS == 'web'

  // The signs stay while the group folds, and for the next time.
  if (isOpen && hasBeenOpen == false) {
    setHasBeenOpen(true)
  }

  // Only a press moves the list. The filter and another page open groups too.
  useLayoutEffect(
    function foldAfterPress() {
      if (isPressed.current) {
        isPressed.current = false
        foldGroup(group.title, isOpen)
      }
    },
    [group.title, isOpen],
  )

  function toggle() {
    isPressed.current = true

    if (isOpen) {
      closeGroup(group.title)

      return
    }

    openGroup(group.title)
  }

  return (
    <View testID="list-section">
      <Pressable
        aria-expanded={isOpen}
        role="button"
        style={styles.groupTitle}
        onPress={toggle}
      >
        <View testID="group-arrow">
          <Icon height={14} name="chevron-right" width={14} />
        </View>
        <View testID="group-sign">
          <GroupSign groupId={group.id} />
        </View>
        <Text style={styles.groupLabel}>{group.title}</Text>
        <Text style={styles.groupCount}>{group.links.length}</Text>
      </Pressable>

      <View accessibilityLabel={group.title} role="group">
        <View style={styles.links}>
          {hasLinks &&
            group.links.map(function showLink(link) {
              return (
                <DocsNavLink
                  key={link.href}
                  hasSign={hasBeenOpen}
                  link={link}
                />
              )
            })}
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
      return isNamed(link, searchedText)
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

function filterWithSlash() {
  if (typeof document == 'undefined') {
    return
  }

  function handleKey(event: KeyboardEvent) {
    if (event.key == '/' && isForThePage(event)) {
      event.preventDefault()

      // A closed list comes back, or there would be no field to type in.
      if (isListClosed() && hasListColumn()) {
        openList()
      }

      focusFilter()
    }
  }

  document.addEventListener('keydown', handleKey)

  return function stopListening() {
    document.removeEventListener('keydown', handleKey)
  }
}

// Down and up lead from the field through the links that are shown, and back.
function moveWithArrows() {
  if (typeof document == 'undefined') {
    return
  }

  const list = document.getElementById('docs-list')

  function handleKey(event: KeyboardEvent) {
    const steps: Partial<Record<string, number>> = { ArrowDown: 1, ArrowUp: -1 }
    const step = steps[event.key]

    if (list == null || step == null) {
      return
    }

    const stops = [...list.querySelectorAll<HTMLElement>(`#${FILTER_ID},a`)]
    const shownStops = stops.filter(function isShown(stop) {
      return stop.checkVisibility({ visibilityProperty: true })
    })
    const place = shownStops.findIndex(function hasFocus(stop) {
      return stop == document.activeElement
    })
    const nextStop = shownStops[place + step]

    if (place >= 0 && nextStop != null) {
      event.preventDefault()
      nextStop.focus()
    }
  }

  list?.addEventListener('keydown', handleKey)

  return function stopListening() {
    list?.removeEventListener('keydown', handleKey)
  }
}

function goBackToLastPlace() {
  if (typeof document == 'undefined') {
    return
  }

  const lastPlace = readListPlace()
  const groups = document.getElementById(GROUPS_ID)

  // On a slow line somebody can scroll the built list before this runs.
  if (groups != null && groups.scrollTop > 0) {
    listVisitor.noteMove()

    return
  }

  if (lastPlace != null && groups != null) {
    groups.scrollTop = lastPlace
  }

  scrollListToCurrentPage()
}

function followVisitor() {
  if (typeof document == 'undefined') {
    return
  }

  const groups = document.getElementById(GROUPS_ID)

  if (groups == null) {
    return
  }

  return listVisitor.follow(groups)
}

const styles = StyleSheet.create({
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
  // Hidden without leaving the page, so that it can be seen going.
  closedDrawer: Platform.select({
    web: { opacity: 0, visibility: 'hidden' },
    default: { display: 'none' },
  }),
  filter: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingStart: 22,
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
  // Shown by a style rule, and only where the list stands beside the page.
  close: {
    display: 'none',
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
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
    paddingTop: 10,
    paddingBottom: 36,
    paddingStart: 10,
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
    gap: 11,
    paddingStart: 13,
    paddingEnd: 10,
    borderRadius: 10,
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
  // The signs stand below the arrow of the group, and the names below its name.
  // No plate touches another one.
  links: {
    gap: 3,
    marginTop: 6,
    marginBottom: 12,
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
    return { opacity: 0, visibility: 'hidden' }
  }

  return { display: 'none' }
}

const drawerEndLooks: WindowLook[] = [
  { below: narrowestWindowWithTopLinks, look: { display: 'flex' } },
]
