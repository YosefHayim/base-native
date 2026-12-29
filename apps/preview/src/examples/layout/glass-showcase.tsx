import { useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Glass } from 'touchmade/glass'
import { Icon, type IconName } from 'touchmade/icon'

import copy from '@/copy/glass.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

import {
  MadeiraPicture,
  type MadeiraPlace,
} from '@/examples/overlays/expanding-card-pictures'

const PLACES: readonly MadeiraPlace[] = ['waterfall', 'peaks', 'headland']
const TAB_ICONS: readonly IconName[] = ['map', 'heart', 'person']

export function GlassShowcase() {
  const [chosenTab, setChosenTab] = useState(0)

  return (
    <ShowcaseSheet>
      <View style={looks.phone}>
        <ScrollView
          accessibilityLabel={copy.showcaseLabel}
          contentContainerStyle={looks.walks}
          showsVerticalScrollIndicator={false}
        >
          {copy.showcaseWalks.map(function showWalk(walk, position) {
            return (
              <View key={walk.name} style={looks.walk}>
                <View style={looks.picture}>
                  <MadeiraPicture place={PLACES[position] ?? 'peaks'} />
                </View>
                <View style={looks.walkWords}>
                  <Text style={looks.walkName}>{walk.name}</Text>
                  <Text style={looks.quiet}>{walk.length}</Text>
                </View>
              </View>
            )
          })}
        </ScrollView>

        <Glass layout="top-bar" style={looks.topBar}>
          <Text style={looks.title}>{copy.showcaseTitle}</Text>
          <Text style={looks.count}>{copy.showcaseCount}</Text>
        </Glass>

        <Glass layout="pill" style={looks.tabs}>
          {copy.showcaseTabs.map(function showTab(tab, position) {
            const isChosen = position == chosenTab

            return (
              <Pressable
                accessibilityLabel={tab.label}
                accessibilityRole="tab"
                accessibilityState={{ selected: isChosen }}
                aria-selected={isChosen}
                key={tab.label}
                onPress={function chooseTab() {
                  setChosenTab(position)
                }}
                style={[looks.tab, isChosen && looks.chosenTab]}
              >
                <TabIcon
                  isChosen={isChosen}
                  name={TAB_ICONS[position] ?? 'map'}
                />
              </Pressable>
            )
          })}
        </Glass>
      </View>
    </ShowcaseSheet>
  )
}

interface TabIconProps {
  isChosen: boolean
  name: IconName
}

function TabIcon({ isChosen, name }: TabIconProps) {
  if (isChosen) {
    return <Icon color={design.background} height={20} name={name} width={20} />
  }

  return <Icon color={design.foreground} height={20} name={name} width={20} />
}

const looks = StyleSheet.create({
  phone: {
    height: 420,
    overflow: 'hidden',
    margin: -24,
    borderRadius: 23,
    borderCurve: 'continuous',
    backgroundColor: design.background,
  },
  walks: {
    gap: 14,
    paddingTop: 10,
    paddingBottom: 84,
    paddingHorizontal: 10,
  },
  walk: {
    gap: 8,
  },
  picture: {
    height: 250,
    overflow: 'hidden',
    borderRadius: 14,
    borderCurve: 'continuous',
  },
  walkWords: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  walkName: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '600',
  },
  quiet: {
    color: design.mutedForeground,
    fontSize: 14,
  },
  topBar: {
    position: 'absolute',
    top: 0,
    start: 0,
    end: 0,
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderTopLeftRadius: 23,
    borderTopRightRadius: 23,
  },
  title: {
    color: design.foreground,
    fontSize: 19,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  count: {
    color: design.foreground,
    fontSize: 14,
  },
  tabs: {
    position: 'absolute',
    bottom: 16,
    flexDirection: 'row',
    gap: 4,
    padding: 5,
  },
  tab: {
    width: 56,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
  },
  chosenTab: {
    backgroundColor: design.foreground,
  },
})
