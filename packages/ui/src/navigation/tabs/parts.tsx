// What the pieces of tabs share. How they look is in tabs.tsx.
import { type ReactNode, useContext } from 'react'
import type { Animated, StyleProp, ViewStyle } from 'react-native'

import type { UnreadCountWords } from '../../buttons/unread-count/words'
import type { SomeWords } from '../../design/language'
import type { MarkerChoices } from '../../hooks/use-marker-choices'
import type { EntrancePreset } from '../../motion/entrance/entrance'
import type { TabDrop } from '../tab-drop'
import type { TabsListVariant } from './marker'
import type { PageSide } from './opening'
import { SharedTabs, SharedTabsList } from './share'

export type TabsOrientation = 'horizontal' | 'vertical'

export interface TabsProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  value?: string
  defaultValue?: string
  onValueChange?: (selected: string) => void
  orientation?: TabsOrientation
  swipeable?: boolean
  entrance?: EntrancePreset
}

export interface TabsListProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  variant?: TabsListVariant
  // A clear drop in front of the tabs, such as GlassDrop from glass-drop. It
  // glides sideways, so tabs below each other keep their usual mark.
  drop?: TabDrop
}

type Words = string | number

// Words name a tab. An icon can't, so it needs a name for screen readers.
type TabFace =
  | { children: Words | readonly Words[]; label?: string }
  | { children: ReactNode; label: string }

export type TabsTriggerProps = TabSettings & TabFace

export interface TabSettings {
  value: string
  style?: StyleProp<ViewStyle>
  disabled?: boolean
  count?: number | null
  hasDot?: boolean
  words?: SomeWords<UnreadCountWords>
}

export interface TabsContentProps {
  value: string
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export interface TabsState {
  tabsId: string
  selectedTab: string | null
  // The first page is simply there, and every page after it fades in.
  hasChangedTab: boolean
  orientation: TabsOrientation
  // The tabs whose pages can be swiped. Nothing when they can't.
  swipedTabs: readonly string[] | null
  // Pages from the first one, 0.5 while a finger is halfway to the second.
  swipePosition: Animated.Value
  selectTab: (nextTab: string) => void
  rememberDisabledTab: (tab: string, isDisabled: boolean) => void
}

export interface TabsListState {
  variant: TabsListVariant
  pageSide: PageSide
  marker: MarkerChoices
  // The moving marker is drawn. Before that the open tab draws its own.
  isMarkerReady: boolean
}

export function useTabs(): TabsState {
  const tabs = useContext(SharedTabs)

  if (tabs == null) {
    throw new Error('Put TabsList, TabsTrigger and TabsContent inside Tabs.')
  }

  return tabs
}

export function useTabsList(): TabsListState {
  const tabsList = useContext(SharedTabsList)

  if (tabsList == null) {
    throw new Error('Put TabsTrigger inside TabsList.')
  }

  return tabsList
}

// The tabs stand below each other, beside their pages.
export function useIsInColumn(): boolean {
  const { orientation } = useTabs()

  return orientation == 'vertical'
}

export function isTriggerSelected(
  selectedTab: string | null,
  triggerTab: string,
): boolean {
  return selectedTab == triggerTab
}
