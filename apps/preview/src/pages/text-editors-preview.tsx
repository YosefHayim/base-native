import {
  type EditorPicture,
  TextEditor,
  TextEditorReading,
  TextEditorSurface,
  TextEditorToolbar,
  TextEditorTooltip,
} from 'base-native/text-editors'

import copy from '@/copy/text-editors.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function TextEditorsPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.sizeNote} title={copy.sizeTitle}>
        <SampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <TextEditor
            defaultValue={copy.smallText}
            entrance="none"
            placeholder={copy.smallPlaceholder}
            size="sm"
          >
            <TextEditorToolbar />
            <TextEditorSurface />
          </TextEditor>
        </SampleCase>

        <SampleCase api={copy.advancedApi} name={copy.advancedName} span="half">
          <TextEditor
            defaultValue={copy.advancedText}
            entrance="none"
            level="advanced"
            placeholder={copy.advancedPlaceholder}
            onPickImage={pickSamplePicture}
          >
            <TextEditorToolbar />
            <TextEditorSurface />
          </TextEditor>
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.placeNote} title={copy.placeTitle}>
        <SampleCase api={copy.floatingApi} name={copy.floatingName} span="half">
          <TextEditor
            defaultValue={copy.floatingText}
            entrance="none"
            placeholder={copy.smallPlaceholder}
            toolbar="floating"
          >
            <TextEditorSurface />
            <TextEditorToolbar />
          </TextEditor>
        </SampleCase>

        <SampleCase api={copy.contextApi} name={copy.contextName} span="half">
          <TextEditor
            defaultValue={copy.contextText}
            entrance="none"
            placeholder={copy.smallPlaceholder}
            toolbar="contextual"
          >
            <TextEditorTooltip
              hint={copy.tooltipHint}
              title={copy.tooltipTitle}
            />
            <TextEditorSurface />
          </TextEditor>
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.readNote} title={copy.readTitle}>
        <SampleCase api={copy.readApi} name={copy.readName} span="full">
          <TextEditorReading text={copy.readText} />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

// Stands for the photo picker of the app.
export async function pickSamplePicture(): Promise<EditorPicture> {
  return {
    address: copy.pictureAddress,
    description: copy.pictureDescription,
  }
}
