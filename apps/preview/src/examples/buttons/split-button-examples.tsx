import { SplitButton } from 'touchmade/split-button'

import copy from '@/copy/split-button.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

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

export function SplitButtonExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.variantNote} title={copy.variantTitle}>
        <ExampleCase api={copy.primaryApi} name={copy.primaryName} span="half">
          <SplitButton
            actions={SAVE_ACTIONS}
            label={copy.sampleLabel}
            onPress={doNothing}
          />
        </ExampleCase>
        <ExampleCase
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
        </ExampleCase>
        <ExampleCase api={copy.outlineApi} name={copy.outlineName} span="half">
          <SplitButton
            actions={SAVE_ACTIONS}
            label={copy.sampleLabel}
            onPress={doNothing}
            variant="outline"
          />
        </ExampleCase>
        <ExampleCase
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
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.sizeNote} title={copy.sizeTitle}>
        <ExampleCase api={copy.smallApi} name={copy.smallName} span="third">
          <SplitButton
            actions={SAVE_ACTIONS}
            label={copy.sampleLabel}
            onPress={doNothing}
            size="sm"
          />
        </ExampleCase>
        <ExampleCase api={copy.largeApi} name={copy.largeName} span="third">
          <SplitButton
            actions={SAVE_ACTIONS}
            label={copy.sampleLabel}
            onPress={doNothing}
            size="lg"
          />
        </ExampleCase>
        <ExampleCase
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
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
