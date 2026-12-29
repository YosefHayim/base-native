import { CategoryTree } from 'touchmade/category-tree'

import copy from '@/copy/category-tree.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function CategoryTreeExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.partsNote} title={copy.partsTitle}>
        <ExampleCase api={copy.partlyApi} name={copy.partlyName} span="half">
          <CategoryTree
            categories={copy.categories}
            defaultOpen={copy.startOpen}
            defaultValue={copy.startPicked}
            entrance="none"
            label={copy.partlyName}
          />
        </ExampleCase>

        <ExampleCase
          api={copy.disabledApi}
          name={copy.disabledName}
          span="half"
        >
          <CategoryTree
            categories={copy.disabledCategories}
            defaultOpen={copy.disabledOpen}
            defaultValue={copy.disabledPicked}
            entrance="none"
            label={copy.disabledName}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        <ExampleCase api={copy.deepApi} name={copy.deepName} span="half">
          <CategoryTree
            categories={copy.deepCategories}
            defaultOpen={copy.deepOpen}
            defaultValue={copy.deepPicked}
            entrance="none"
            label={copy.deepName}
          />
        </ExampleCase>

        <ExampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <CategoryTree
            categories={[]}
            entrance="none"
            label={copy.emptyName}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
