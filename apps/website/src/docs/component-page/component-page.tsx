import { usePathname } from 'expo-router'
import { type ReactNode, useState } from 'react'
import { StyleSheet, View } from 'react-native'

import type { Answers, Question } from '@/docs/answers/component-answers'
import { writeSearchTitle } from '@/docs/catalogue/search-words'
import { useIsInPreviewRoom } from '@/docs/list-preview/is-in-preview-room'
import { RoomPiece } from '@/docs/list-preview/late-preview-room'
import { listPanelSettings } from '@/docs/playground-section/drawing'
import type { Playground } from '@/docs/playground-section/playground'
import { PageTitle } from '@/docs/shell/page-title'
import { useIsInDevice } from '@/docs/window/device-page'
import { WakingPart } from '@/docs/window/waking-part'
import en from '@/en.json'
import type { ApiRow } from './api-parts'
import type { InstallStep } from './install-section'
import { pageBars, pageSections, useWholePage } from './late-page-sections'
import { ANSWERS_ID, QUESTIONS_ID } from './page-section-ids'
import { glideToSection } from './section-glide'
import { DevicePiece } from './stage/device-window'
import { settingsDrawers } from './stage/late-settings-drawer'
import { hasChoices } from './stage/page-choices'
import { Stage } from './stage/stage'
import { useLinkedChoices } from './stage/use-linked-choices'
import { useWasBuiltAhead } from './stage/use-was-built-ahead'
import { ComponentStructuredData } from './structured-data'

export interface ComponentReference {
  apiRows: readonly ApiRow[]
  codeSample: string
  installCommand: string
  manualImport: string
  installStep?: InstallStep
}

interface ComponentPageProps {
  title: string
  description: string
  // None for a component without settings.
  playground: Playground | null
  reference: ComponentReference
  // Only for a component that has something real to say.
  answers?: Answers
  // Only for a component that people ask about.
  askedQuestions?: readonly Question[]
  showcase: ReactNode
  children: ReactNode
}

const allSections = [
  { id: 'preview', title: en.sectionPreview },
  { id: 'installation', title: en.referenceInstall },
  { id: 'examples', title: en.sectionExamples },
  { id: ANSWERS_ID, title: en.sectionAnswers },
  { id: 'api-reference', title: en.sectionApi },
  { id: QUESTIONS_ID, title: en.sectionQuestions },
  { id: 'similar', title: en.sectionSimilar },
]

export function ComponentPage(props: ComponentPageProps) {
  const { title, playground, reference, showcase, children } = props
  const { answers, askedQuestions } = props
  const pathname = usePathname()
  // The links of the bar above the sections. The bar starts to watch scrolling
  // and keys again for each new list, so a page makes its list only once.
  const [linkedSections] = useState(function listSectionsOfPage() {
    return allSections.filter(function isOnThisPage(section) {
      if (section.id == ANSWERS_ID) {
        return answers != null
      }

      if (section.id == QUESTIONS_ID) {
        return askedQuestions != null
      }

      return true
    })
  })
  // The address already names the next page while this one is still shown.
  const [ownPathname] = useState(pathname)
  const isInDevice = useIsInDevice()
  const isInPreviewRoom = useIsInPreviewRoom()
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)

  const wasBuiltAhead = useWasBuiltAhead()
  const isInWindow = isInDevice || isInPreviewRoom

  // Only the component stands in such a window.
  useWholePage(wasBuiltAhead || isInWindow)

  const linkedChoices = useLinkedChoices(playground)

  if (isInPreviewRoom) {
    const name = ownPathname.replace('/components/', '')

    return <RoomPiece name={name}>{showcase}</RoomPiece>
  }

  if (isInDevice) {
    return <DevicePiece playground={playground} showcase={showcase} />
  }

  function toggleSettings() {
    setIsSettingsOpen(isSettingsOpen == false)
  }

  function trySettings() {
    settingsDrawers.forgetLost()
    settingsDrawers.loadAhead('settings')
    setIsSettingsOpen(true)

    if (typeof document != 'undefined') {
      glideToSection('preview', function arrive() {})
    }
  }

  return (
    <View id="component-page" style={styles.page}>
      <PageTitle title={writeSearchTitle(title, pathname)} />
      <ComponentStructuredData path={pathname} title={title} />

      <Stage
        // The built stage makes room for the one that the link chose.
        key={hasChoices(linkedChoices) ? 'linked' : 'usual'}
        codeSample={reference.codeSample}
        description={props.description}
        installCommand={reference.installCommand}
        isSettingsOpen={isSettingsOpen}
        linkedChoices={linkedChoices}
        path={pathname}
        playground={playground}
        showcase={showcase}
        title={title}
        onSettingsToggle={toggleSettings}
      />

      <WakingPart
        name="bar"
        parts={pageBars}
        partProps={{
          title,
          sections: linkedSections,
          installCommand: reference.installCommand,
        }}
        placeId="section-bar"
      />

      <WakingPart
        name="sections"
        parts={pageSections}
        partProps={{
          title,
          reference,
          answers,
          askedQuestions,
          triableNames: listTriableNames(playground),
          examples: children,
          onTry: trySettings,
        }}
        placeId="component-content"
      />
    </View>
  )
}

function listTriableNames(playground: Playground | null) {
  if (playground == null) {
    return []
  }

  return listPanelSettings(playground).map(function readName(setting) {
    return setting.name
  })
}

const styles = StyleSheet.create({
  page: {
    width: '100%',
  },
})
