import type { Design } from 'base-native/design'
import { prepareLooks, useLooks } from 'base-native/design-provider'
import { Pressable, StyleSheet, Text, View } from 'react-native'

interface TextTab<Name> {
  name: Name
  title: string
}

interface TextTabsProps<Name> {
  tabs: readonly TextTab<Name>[]
  chosenName: Name
  onChoose: (name: Name) => void
}

export function TextTabs<Name extends string>({
  tabs,
  chosenName,
  onChoose,
}: TextTabsProps<Name>) {
  const looks = useLooks(describeLooks)

  return (
    <View accessibilityRole="tablist" style={looks.tabs}>
      {tabs.map(function showTab(tab) {
        const isChosen = tab.name == chosenName

        function handlePress() {
          onChoose(tab.name)
        }

        return (
          <Pressable
            accessibilityRole="tab"
            aria-selected={isChosen}
            key={tab.name}
            style={[looks.tab, isChosen && looks.chosenTab]}
            onPress={handlePress}
          >
            <Text style={[looks.title, isChosen && looks.chosenTitle]}>
              {tab.title}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    tabs: {
      flexDirection: 'row',
      gap: 2,
    },
    tab: {
      paddingHorizontal: 8,
      paddingVertical: 6,
      borderRadius: design.radiusMedium,
    },
    chosenTab: {
      backgroundColor: design.secondary,
    },
    title: {
      color: design.mutedForeground,
      fontSize: 13,
      fontWeight: '500',
    },
    chosenTitle: {
      color: design.foreground,
    },
  })

  return looks
}

prepareLooks(describeLooks)
