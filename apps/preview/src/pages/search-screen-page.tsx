import { useState } from 'react'
import { ScreenFrame } from 'touchmade/screen-frame'
import { SearchScreen } from 'touchmade/search-screen'

import copy from '@/copy/search-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { searchScreenPlayground } from '@/docs/playgrounds/search-screen'
import { ScreenPhone } from '@/docs/screen-phone'
import { describeWords } from '@/docs/screen-words'

import { SearchScreenPreview } from './search-screen-preview'
import { findTitle, searchStudio } from './search-screen-studio'

export function SearchScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={searchScreenPlayground}
      previewPath="/preview/search-screen"
      reference={{
        apiRows: [...copy.api, ...describeWords('SearchWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={
        <ScreenPhone hint={copy.hint}>
          <SearchTheStudio />
        </ScreenPhone>
      }
      title={copy.title}
    >
      <SearchScreenPreview />
    </ComponentPage>
  )
}

// The app keeps the last searches, so they are still there after a result.
function SearchTheStudio() {
  const [recent, setRecent] = useState(copy.recent)
  const [openedId, setOpenedId] = useState<string | null>(null)

  if (openedId != null) {
    return (
      <ScreenFrame
        line={copy.openedLine}
        title={findTitle(openedId)}
        onBack={function goBack() {
          setOpenedId(null)
        }}
      />
    )
  }

  return (
    <SearchScreen
      filters={copy.filters}
      ideas={copy.ideas}
      recent={recent}
      onOpen={setOpenedId}
      onRecentChange={setRecent}
      onSearch={searchStudio}
    />
  )
}
