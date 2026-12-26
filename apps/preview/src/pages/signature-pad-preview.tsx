import { SignaturePad } from 'base-native/signature-pad'

import copy from '@/copy/signature-pad.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

import { SAVED_SIGNATURE } from './saved-signature'

export function SignaturePadPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.statesNote} title={copy.statesTitle}>
        <SampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <SignaturePad entrance="none" label={copy.label} />
        </SampleCase>

        <SampleCase api={copy.savedApi} name={copy.savedName} span="half">
          <SignaturePad
            defaultValue={SAVED_SIGNATURE}
            entrance="none"
            label={copy.label}
          />
        </SampleCase>

        <SampleCase api={copy.invalidApi} name={copy.invalidName} span="half">
          <SignaturePad entrance="none" invalid label={copy.label} />
        </SampleCase>

        <SampleCase api={copy.disabledApi} name={copy.disabledName} span="half">
          <SignaturePad
            defaultValue={SAVED_SIGNATURE}
            disabled
            entrance="none"
            label={copy.label}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.wordsNote} title={copy.wordsTitle}>
        <SampleCase api={copy.wordsApi} name={copy.wordsName} span="half">
          <SignaturePad
            clearLabel={copy.spanish.clear}
            entrance="none"
            label={copy.spanish.label}
            placeholder={copy.spanish.placeholder}
            signedLabel={copy.spanish.signed}
            undoLabel={copy.spanish.undo}
            unsignedLabel={copy.spanish.unsigned}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
