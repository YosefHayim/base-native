import { Button } from 'base-native/button'
import { Hint } from 'base-native/hint'
import copy from '@/copy/hint.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function HintPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.shownNote} title={copy.shownTitle}>
        <SampleCase api={copy.shownApi} name={copy.shownName} span="half">
          <Hint entrance="none" message={copy.message} open={true}>
            <Button entrance="none" label={copy.button} />
          </Hint>
        </SampleCase>

        <SampleCase api={copy.hiddenApi} name={copy.hiddenName} span="half">
          <Hint entrance="none" message={copy.message} open={false}>
            <Button entrance="none" label={copy.button} />
          </Hint>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
