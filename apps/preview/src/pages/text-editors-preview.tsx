import {
  type EditorLabels,
  TextEditor,
  TextEditorSurface,
  TextEditorToolbar,
  TextEditorTooltip,
} from 'base-native/text-editors'
import copy from '@/copy/text-editors.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const labels: EditorLabels = copy.labels

export function TextEditorsPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.standardNote} title={copy.standardTitle}>
        <SampleCase
          api={copy.standardSmallApi}
          name={copy.smallName}
          span="half"
        >
          <TextEditor
            defaultValue={copy.smallText}
            entrance="none"
            labels={labels}
            placeholder={copy.smallPlaceholder}
            size="sm"
          >
            <TextEditorToolbar />
            <TextEditorSurface />
          </TextEditor>
        </SampleCase>

        <SampleCase
          api={copy.standardMediumApi}
          name={copy.mediumName}
          span="half"
        >
          <TextEditor
            defaultValue={copy.mediumText}
            entrance="none"
            labels={labels}
            placeholder={copy.mediumPlaceholder}
          >
            <TextEditorToolbar />
            <TextEditorSurface />
          </TextEditor>
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.floatingNote} title={copy.floatingTitle}>
        <SampleCase
          api={copy.floatingSmallApi}
          name={copy.floatingSmallName}
          span="half"
        >
          <TextEditor
            defaultValue={copy.floatingSmallText}
            entrance="none"
            labels={labels}
            placeholder={copy.smallPlaceholder}
            size="sm"
            toolbar="floating"
          >
            <TextEditorSurface />
            <TextEditorToolbar />
          </TextEditor>
        </SampleCase>

        <SampleCase
          api={copy.floatingMediumApi}
          name={copy.floatingMediumName}
          span="half"
        >
          <TextEditor
            defaultValue={copy.floatingMediumText}
            entrance="none"
            labels={labels}
            placeholder={copy.mediumPlaceholder}
            toolbar="floating"
          >
            <TextEditorSurface />
            <TextEditorToolbar />
          </TextEditor>
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.contextualNote} title={copy.contextualTitle}>
        <SampleCase
          api={copy.contextBasicApi}
          name={copy.contextBasicName}
          span="half"
        >
          <TextEditor
            defaultValue={copy.contextText}
            entrance="none"
            labels={labels}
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

        <SampleCase
          api={copy.contextAdvancedApi}
          name={copy.contextAdvancedName}
          span="half"
        >
          <TextEditor
            defaultValue={copy.contextText}
            entrance="none"
            labels={labels}
            level="advanced"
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
    </SampleBoard>
  )
}
