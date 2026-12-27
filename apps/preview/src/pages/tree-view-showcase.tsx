import { design } from 'base-native/design'
import { Switch } from 'base-native/switch'
import { TreeView } from 'base-native/tree-view'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/tree-view.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function TreeViewShowcase() {
  const [showsGuides, setShowsGuides] = useState(true)

  return (
    <ShowcaseSheet>
      <Text style={looks.title}>{copy.showcaseTitle}</Text>

      <View style={looks.files}>
        <TreeView
          branches={copy.showcaseFolders}
          size="md"
          entrance="none"
          showConnectors={showsGuides}
          showMarks={false}
          defaultOpen
        />
      </View>

      <View style={looks.setting}>
        <Text style={looks.label}>{copy.showcaseGuides}</Text>
        <Switch
          entrance="none"
          label={copy.showcaseGuides}
          checked={showsGuides}
          onCheckedChange={setShowsGuides}
        />
      </View>
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  // Pulls the chevrons, which sit inside their rows, onto the title's edge.
  files: {
    marginHorizontal: -12,
  },
  setting: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  label: {
    color: design.mutedForeground,
    fontSize: 13,
  },
})
