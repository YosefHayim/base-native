import { useState } from 'react'
import { Markdown } from 'touchmade/markdown'

import copy from '@/copy/markdown.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const fillsTile = { alignSelf: 'stretch' } as const

export function MarkdownExamples() {
  const [tasksText, setTasksText] = useState(copy.tasksText)

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.partsNote} title={copy.partsTitle}>
        <ExampleCase api={copy.tasksApi} name={copy.tasksName} span="half">
          <Markdown
            onTextChange={setTasksText}
            style={fillsTile}
            text={tasksText}
          />
        </ExampleCase>

        <ExampleCase api={copy.listsApi} name={copy.listsName} span="half">
          <Markdown style={fillsTile} text={copy.listsText} />
        </ExampleCase>

        <ExampleCase api={copy.codeApi} name={copy.codeName} span="half">
          <Markdown style={fillsTile} text={copy.codeText} />
        </ExampleCase>

        <ExampleCase api={copy.quoteApi} name={copy.quoteName} span="half">
          <Markdown style={fillsTile} text={copy.quoteText} />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.writingNote} title={copy.writingTitle}>
        <ExampleCase api={copy.calmApi} name={copy.calmName} span="half">
          <Markdown streaming style={fillsTile} text={copy.halfText} />
        </ExampleCase>

        <ExampleCase api={copy.rawApi} name={copy.rawName} span="half">
          <Markdown style={fillsTile} text={copy.halfText} />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.sizeNote} title={copy.sizeTitle}>
        <ExampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <Markdown size="sm" style={fillsTile} text={copy.sizeText} />
        </ExampleCase>

        <ExampleCase api={copy.largeApi} name={copy.largeName} span="half">
          <Markdown size="lg" style={fillsTile} text={copy.sizeText} />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
