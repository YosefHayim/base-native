import { usePathname } from 'expo-router'
import { type ReactNode, useState } from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import {
  type Answers,
  ComponentAnswers,
} from '@/docs/answers/component-answers'
import { writeSearchTitle } from '@/docs/catalogue/search-words'
import { RoomPiece, useIsInPreviewRoom } from '@/docs/list-preview/preview-room'
import { listPanelSettings } from '@/docs/playground-section/drawing'
import type { Playground } from '@/docs/playground-section/playground'
import { sourceFolderUrl } from '@/docs/shell/docs-urls'
import { PageTitle } from '@/docs/shell/page-title'
import { docsColors } from '@/docs/theme/docs-colors'
import { useIsInDevice } from '@/docs/window/device-page'
import { WindowBox } from '@/docs/window/window-box'
import type { WindowLook } from '@/docs/window/window-look'
import {
  narrowestWindowWithTopLinks,
  pageSide,
  pageSideLooks,
  pageStart,
} from '@/docs/window/window-widths'
import en from '@/en.json'
import { ApiList } from './api-list'
import type { ApiRow } from './api-parts'
import { CodeText } from './code-box'
import { CopyCodeButton } from './copy-code-button'
import { Facts, findSourceFile } from './facts'
import { InstallSection, type InstallStep } from './install-section'
import { PageEnd, SimilarComponents } from './page-end'
import { SectionBar } from './section-bar'
import { glideToSection } from './section-glide'
import { DevicePiece } from './stage/device-window'
import { settingsDrawers } from './stage/late-settings-drawer'
import { hasChoices } from './stage/page-choices'
import { Stage } from './stage/stage'
import { useLinkedChoices } from './stage/use-linked-choices'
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
  showcase: ReactNode
  children: ReactNode
}

const ANSWERS_ID = 'answers'

const sectionsWithAnswers = [
  { id: 'preview', title: en.sectionPreview },
  { id: 'installation', title: en.referenceInstall },
  { id: 'examples', title: en.sectionExamples },
  { id: ANSWERS_ID, title: en.sectionAnswers },
  { id: 'api-reference', title: en.sectionApi },
  { id: 'similar', title: en.sectionSimilar },
]

const sectionsWithoutAnswers = sectionsWithAnswers.filter(
  function isOnEveryPage(section) {
    return section.id != ANSWERS_ID
  },
)

export function ComponentPage(props: ComponentPageProps) {
  const { title, playground, reference, answers, showcase, children } = props
  const pathname = usePathname()
  // The address already names the next page while this one is still shown.
  const [ownPathname] = useState(pathname)
  const isInDevice = useIsInDevice()
  const isInPreviewRoom = useIsInPreviewRoom()
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)

  const linkedChoices = useLinkedChoices(playground)
  const sourceFile = findSourceFile(reference.installCommand)

  if (isInPreviewRoom) {
    const name = ownPathname.replace('/components/', '')

    return <RoomPiece name={name}>{showcase}</RoomPiece>
  }

  if (isInDevice) {
    return <DevicePiece playground={playground} showcase={showcase} />
  }

  let pageSections = sectionsWithoutAnswers

  if (answers != null) {
    pageSections = sectionsWithAnswers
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
    <View id="component-page" style={looks.page}>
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

      <SectionBar sections={pageSections} title={title}>
        <Facts installCommand={reference.installCommand} place="bar" />
      </SectionBar>

      <WindowBox
        id="component-content"
        style={looks.content}
        windowLooks={pageSideLooks}
      >
        <WindowBox
          id="install-and-use"
          style={looks.installAndUse}
          windowLooks={installAndUseLooks}
        >
          <PageSectionBlock id="installation" title={en.referenceInstall}>
            <InstallSection
              installStep={reference.installStep}
              manualImport={reference.manualImport}
              npmCommand={reference.installCommand}
            />
          </PageSectionBlock>

          <PageSectionBlock id="usage" title={en.referenceCode}>
            <UsageSample sample={reference.codeSample} />
          </PageSectionBlock>
        </WindowBox>

        <PageSectionBlock id="examples" title={en.sectionExamples}>
          {children}
        </PageSectionBlock>

        {answers != null && (
          <PageSectionBlock id={ANSWERS_ID} title={en.sectionAnswers}>
            <ComponentAnswers answers={answers} />
          </PageSectionBlock>
        )}

        <PageSectionBlock id="api-reference" title={en.referenceApi}>
          <ApiList
            controlName={title}
            rows={reference.apiRows}
            triableNames={listTriableNames(playground)}
            onTry={trySettings}
          />
        </PageSectionBlock>

        <PageSectionBlock id="similar" title={en.similarTitle}>
          <SimilarComponents />
          <PageEnd
            sourceAddress={`${sourceFolderUrl}/${sourceFile}`}
            title={title}
          />
        </PageSectionBlock>
      </WindowBox>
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

interface PageSectionBlockProps {
  id: string
  title: string
  children: ReactNode
}

function PageSectionBlock({ id, title, children }: PageSectionBlockProps) {
  return (
    <View id={id} style={looks.section}>
      <Text aria-level={2} role="heading" style={looks.sectionTitle}>
        {title}
      </Text>
      {children}
    </View>
  )
}

interface UsageSampleProps {
  sample: string
}

function UsageSample({ sample }: UsageSampleProps) {
  return (
    <View style={looks.usage}>
      <ScrollView
        contentContainerStyle={looks.usageCode}
        style={looks.usagePlace}
        tabIndex={0}
        testID="code-scroll"
      >
        <CodeText sample={sample} />
      </ScrollView>
      <View style={looks.usageCopy}>
        <CopyCodeButton
          copiedLabel={en.copiedCode}
          label={en.copyCode}
          sample={sample}
        />
      </View>
    </View>
  )
}

const looks = StyleSheet.create({
  page: {
    width: '100%',
  },
  content: {
    width: '100%',
    maxWidth: 1120 + pageStart + pageSide,
    paddingStart: pageStart,
    paddingEnd: pageSide,
    paddingBottom: 72,
  },
  installAndUse: {
    flexDirection: 'row',
    gap: 28,
  },
  section: {
    minWidth: 0,
    gap: 24,
    paddingTop: 56,
  },
  sectionTitle: {
    color: design.foreground,
    fontSize: 26,
    fontWeight: '600',
    letterSpacing: -0.6,
    lineHeight: 32,
  },
  usage: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 16,
    borderCurve: 'continuous',
    backgroundColor: docsColors.stage,
  },
  usagePlace: {
    maxHeight: 420,
    // What stands outside of it is cut off, so the ring of the keys stays inside.
    outlineOffset: -4,
  },
  usageCode: {
    paddingVertical: 18,
    paddingStart: 20,
    paddingEnd: 52,
  },
  usageCopy: {
    position: 'absolute',
    top: 12,
    end: 14,
  },
})

const installAndUseLooks: WindowLook[] = [
  {
    below: narrowestWindowWithTopLinks,
    look: { flexDirection: 'column', gap: 0 },
  },
]
