import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Switch } from 'touchmade/switch'
import { TreeView } from 'touchmade/tree-view'

import copy from '@/copy/tree-view.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

export function TreeViewShowcase() {
  const [showsGuides, setShowsGuides] = useState(true)

  return (
    <ShowcaseSheet>
      <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>

      <View style={styles.files}>
        <TreeView
          branches={copy.showcaseFolders}
          size="md"
          entrance="none"
          showConnectors={showsGuides}
          showMarks={false}
          defaultOpen
        />
      </View>

      <View style={styles.setting}>
        <Text style={styles.label}>{copy.showcaseGuides}</Text>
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

const styles = StyleSheet.create({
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
