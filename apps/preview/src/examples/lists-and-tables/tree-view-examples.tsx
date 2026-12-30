import { StyleSheet } from 'react-native'
import { design } from 'touchmade/design'
import { type TreeBranch, TreeView } from 'touchmade/tree-view'
import copy from '@/copy/tree-view.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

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

export function TreeViewExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.casesNote} title={copy.casesTitle}>
        <ExampleCase api={copy.simpleApi} name={copy.simpleName} span="half">
          <TreeView
            branches={workshopBranches}
            size="sm"
            entrance="none"
            showConnectors={false}
            showMarks={false}
            style={styles.tree}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  tree: {
    alignSelf: 'stretch',
    maxWidth: design.dialogMaxWidth,
    width: '100%',
  },
})
