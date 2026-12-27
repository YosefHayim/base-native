import { SplitButton } from 'base-native/split-button'

import copy from '@/copy/split-button.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

function doNothing() {}

const SAVE_ACTIONS = [
  { icon: 'copy', label: copy.sampleCopy, onPress: doNothing },
  { icon: 'grid', label: copy.sampleTemplate, onPress: doNothing },
  {
    destructive: true,
    icon: 'delete',
    label: copy.sampleDelete,
    onPress: doNothing,
  },
] as const

const REMOVE_ACTIONS = [
  { label: copy.removeMine, onPress: doNothing },
  { destructive: true, label: copy.removeAll, onPress: doNothing },
]

export function SplitButtonPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.variantNote} title={copy.variantTitle}>
        <SampleCase api={copy.primaryApi} name={copy.primaryName} span="half">
          <SplitButton
            actions={SAVE_ACTIONS}
            label={copy.sampleLabel}
            onPress={doNothing}
          />
        </SampleCase>
        <SampleCase
          api={copy.secondaryApi}
          name={copy.secondaryName}
          span="half"
        >
          <SplitButton
            actions={SAVE_ACTIONS}
            label={copy.sampleLabel}
            onPress={doNothing}
            variant="secondary"
          />
        </SampleCase>
        <SampleCase api={copy.outlineApi} name={copy.outlineName} span="half">
          <SplitButton
            actions={SAVE_ACTIONS}
            label={copy.sampleLabel}
            onPress={doNothing}
            variant="outline"
          />
        </SampleCase>
        <SampleCase
          api={copy.destructiveApi}
          name={copy.destructiveName}
          span="half"
        >
          <SplitButton
            actions={REMOVE_ACTIONS}
            label={copy.removeLabel}
            onPress={doNothing}
            variant="destructive"
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.sizeNote} title={copy.sizeTitle}>
        <SampleCase api={copy.smallApi} name={copy.smallName} span="third">
          <SplitButton
            actions={SAVE_ACTIONS}
            label={copy.sampleLabel}
            onPress={doNothing}
            size="sm"
          />
        </SampleCase>
        <SampleCase api={copy.largeApi} name={copy.largeName} span="third">
          <SplitButton
            actions={SAVE_ACTIONS}
            label={copy.sampleLabel}
            onPress={doNothing}
            size="lg"
          />
        </SampleCase>
        <SampleCase
          api={copy.disabledApi}
          name={copy.disabledName}
          span="third"
        >
          <SplitButton
            actions={SAVE_ACTIONS}
            disabled
            label={copy.sampleLabel}
            onPress={doNothing}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
