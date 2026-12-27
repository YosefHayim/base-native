import { Markdown } from 'base-native/markdown'
import { useState } from 'react'

import copy from '@/copy/markdown.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const fillsTile = { alignSelf: 'stretch' } as const

export function MarkdownPreview() {
  const [tasksText, setTasksText] = useState(copy.tasksText)

  return (
    <SampleBoard>
      <SampleGroup note={copy.partsNote} title={copy.partsTitle}>
        <SampleCase api={copy.tasksApi} name={copy.tasksName} span="half">
          <Markdown
            onTextChange={setTasksText}
            style={fillsTile}
            text={tasksText}
          />
        </SampleCase>

        <SampleCase api={copy.listsApi} name={copy.listsName} span="half">
          <Markdown style={fillsTile} text={copy.listsText} />
        </SampleCase>

        <SampleCase api={copy.codeApi} name={copy.codeName} span="half">
          <Markdown style={fillsTile} text={copy.codeText} />
        </SampleCase>

        <SampleCase api={copy.quoteApi} name={copy.quoteName} span="half">
          <Markdown style={fillsTile} text={copy.quoteText} />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.writingNote} title={copy.writingTitle}>
        <SampleCase api={copy.calmApi} name={copy.calmName} span="half">
          <Markdown streaming style={fillsTile} text={copy.halfText} />
        </SampleCase>

        <SampleCase api={copy.rawApi} name={copy.rawName} span="half">
          <Markdown style={fillsTile} text={copy.halfText} />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.sizeNote} title={copy.sizeTitle}>
        <SampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <Markdown size="sm" style={fillsTile} text={copy.sizeText} />
        </SampleCase>

        <SampleCase api={copy.largeApi} name={copy.largeName} span="half">
          <Markdown size="lg" style={fillsTile} text={copy.sizeText} />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
