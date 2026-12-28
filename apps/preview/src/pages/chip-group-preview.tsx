import { ChipGroup } from 'touchmade/chip-group'

import copy from '@/copy/chip-group.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

import { interestChips } from './chip-group-chips'

export function ChipGroupPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.previewNote} title={copy.previewTitle}>
        <SampleCase api={copy.limitApi} name={copy.limitName} span="half">
          <ChipGroup
            chips={interestChips}
            defaultValue={['walks', 'food', 'sea']}
            entrance="none"
            label={copy.limitLabel}
            limit={3}
            type="multiple"
          />
        </SampleCase>

        <SampleCase api={copy.scrollApi} name={copy.scrollName} span="half">
          <ChipGroup
            chips={copy.recipes}
            defaultValue="soup"
            entrance="none"
            label={copy.scrollLabel}
            layout="scroll"
            type="single"
          />
        </SampleCase>

        <SampleCase api={copy.oneApi} name={copy.oneName} span="half">
          <ChipGroup
            chips={copy.sizes}
            defaultValue="40"
            entrance="none"
            label={copy.oneLabel}
            size="lg"
            type="single"
          />
        </SampleCase>

        <SampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <ChipGroup
            chips={copy.messages}
            defaultValue={['unread']}
            entrance="none"
            label={copy.smallLabel}
            showLabel={false}
            size="sm"
            type="multiple"
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
