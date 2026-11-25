import { theme } from 'base-native/theme'
import { type TreeBranch, TreeView } from 'base-native/tree-view'
import { StyleSheet } from 'react-native'
import copy from '@/copy/tree-view.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const workshopBranches = [
  {
    label: copy.workshop,
    mark: copy.workshopMark,
    children: [
      {
        label: copy.clay,
        mark: copy.clayMark,
        children: [],
      },
      {
        label: copy.glaze,
        mark: copy.glazeMark,
        children: [],
      },
    ],
  },
] satisfies readonly TreeBranch[]

export function TreeViewPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.casesNote} title={copy.casesTitle}>
        <SampleCase api={copy.simpleApi} name={copy.simpleName} span="half">
          <TreeView
            branches={workshopBranches}
            density="simple"
            entrance="none"
            showsConnectors={false}
            showsMarks={false}
            style={looks.tree}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  tree: {
    alignSelf: 'stretch',
    maxWidth: theme.dialogMaxWidth,
    width: '100%',
  },
})
