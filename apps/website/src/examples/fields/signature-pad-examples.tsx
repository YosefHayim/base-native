import { SignaturePad } from 'touchmade/signature-pad'

import copy from '@/copy/signature-pad.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import { SAVED_SIGNATURE } from './saved-signature'

export function SignaturePadExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.statesNote} title={copy.statesTitle}>
        <ExampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <SignaturePad entrance="none" label={copy.label} />
        </ExampleCase>

        <ExampleCase api={copy.savedApi} name={copy.savedName} span="half">
          <SignaturePad
            defaultValue={SAVED_SIGNATURE}
            entrance="none"
            label={copy.label}
          />
        </ExampleCase>

        <ExampleCase api={copy.invalidApi} name={copy.invalidName} span="half">
          <SignaturePad entrance="none" invalid label={copy.label} />
        </ExampleCase>

        <ExampleCase
          api={copy.disabledApi}
          name={copy.disabledName}
          span="half"
        >
          <SignaturePad
            defaultValue={SAVED_SIGNATURE}
            disabled
            entrance="none"
            label={copy.label}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.wordsNote} title={copy.wordsTitle}>
        <ExampleCase api={copy.wordsApi} name={copy.wordsName} span="half">
          <SignaturePad
            words={{
              clear: copy.spanish.clear,
              signed: copy.spanish.signed,
              undo: copy.spanish.undo,
              notSigned: copy.spanish.unsigned,
            }}
            entrance="none"
            label={copy.spanish.label}
            placeholder={copy.spanish.placeholder}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
