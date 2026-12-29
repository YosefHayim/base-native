import { CategoryTree } from 'touchmade/category-tree'

import copy from '@/copy/category-tree.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function CategoryTreePreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.partsNote} title={copy.partsTitle}>
        <SampleCase api={copy.partlyApi} name={copy.partlyName} span="half">
          <CategoryTree
            categories={copy.categories}
            defaultOpen={copy.startOpen}
            defaultValue={copy.startPicked}
            entrance="none"
            label={copy.partlyName}
          />
        </SampleCase>

        <SampleCase api={copy.disabledApi} name={copy.disabledName} span="half">
          <CategoryTree
            categories={copy.disabledCategories}
            defaultOpen={copy.disabledOpen}
            defaultValue={copy.disabledPicked}
            entrance="none"
            label={copy.disabledName}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        <SampleCase api={copy.deepApi} name={copy.deepName} span="half">
          <CategoryTree
            categories={copy.deepCategories}
            defaultOpen={copy.deepOpen}
            defaultValue={copy.deepPicked}
            entrance="none"
            label={copy.deepName}
          />
        </SampleCase>

        <SampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <CategoryTree
            categories={[]}
            entrance="none"
            label={copy.emptyName}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
