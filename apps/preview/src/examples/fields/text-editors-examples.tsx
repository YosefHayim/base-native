import {
  type EditorPicture,
  TextEditor,
  TextEditorReading,
  TextEditorSurface,
  TextEditorToolbar,
  TextEditorTooltip,
} from 'touchmade/text-editors'

import copy from '@/copy/text-editors.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function TextEditorsExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.sizeNote} title={copy.sizeTitle}>
        <ExampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <TextEditor
            defaultValue={copy.smallText}
            entrance="none"
            placeholder={copy.smallPlaceholder}
            size="sm"
          >
            <TextEditorToolbar />
            <TextEditorSurface />
          </TextEditor>
        </ExampleCase>

        <ExampleCase
          api={copy.advancedApi}
          name={copy.advancedName}
          span="half"
        >
          <TextEditor
            defaultValue={copy.advancedText}
            entrance="none"
            level="advanced"
            placeholder={copy.advancedPlaceholder}
            onPickImage={pickExamplePicture}
          >
            <TextEditorToolbar />
            <TextEditorSurface />
          </TextEditor>
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.placeNote} title={copy.placeTitle}>
        <ExampleCase
          api={copy.floatingApi}
          name={copy.floatingName}
          span="half"
        >
          <TextEditor
            defaultValue={copy.floatingText}
            entrance="none"
            placeholder={copy.smallPlaceholder}
            toolbar="floating"
          >
            <TextEditorSurface />
            <TextEditorToolbar />
          </TextEditor>
        </ExampleCase>

        <ExampleCase api={copy.contextApi} name={copy.contextName} span="half">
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
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.readNote} title={copy.readTitle}>
        <ExampleCase api={copy.readApi} name={copy.readName} span="full">
          <TextEditorReading text={copy.readText} />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

// Stands for the photo picker of the app.
export async function pickExamplePicture(): Promise<EditorPicture> {
  return {
    address: copy.pictureAddress,
    description: copy.pictureDescription,
  }
}
