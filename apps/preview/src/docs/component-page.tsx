import { usePathname } from 'expo-router'
import { type ReactNode, useState } from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'

import en from '../en.json'
import { type Answers, ComponentAnswers } from './answers/component-answers'
import { ApiList } from './api-list'
import type { ApiRow } from './api-parts'
import { catalogueEntries, pickLiveEntries } from './catalogue'
import { cataloguePlaygrounds } from './catalogue-playgrounds'
import { catalogueSamples } from './catalogue-samples'
import { CodeText } from './code-box'
import { CopyCodeButton } from './copy-code-button'
import { useIsInDevice } from './device-page'
import { docsColors } from './docs-colors'
import { sourceFolderUrl } from './docs-urls'
import { Facts } from './facts'
import { InstallSection, type InstallStep } from './install-section'
import { RoomPiece, useIsInPreviewRoom } from './list-preview/preview-room'
import { PageEnd, SimilarComponents } from './page-end'
import { PageTitle } from './page-title'
import { listPanelSettings } from './playground-section/drawing'
import type { Playground } from './playground-section/playground'
import { writeSearchTitle } from './search-words'
import { SectionBar } from './section-bar'
import { glideToSection } from './section-glide'
import { DevicePiece } from './stage/device-window'
import { hasChoices } from './stage/page-choices'
import { Stage } from './stage/stage'
import { useLinkedChoices } from './stage/use-linked-choices'
import { ComponentStructuredData } from './structured-data'
import { WindowBox } from './window-box'
import type { WindowLook } from './window-look'
import {
  narrowestWindowWithTopLinks,
  pageSide,
  pageSideLooks,
  pageStart,
} from './window-widths'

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
  previewPath: string
  reference: ComponentReference
  // Only for a component that has something real to say.
  answers?: Answers
  showcase?: ReactNode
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
  const { title, reference, answers, showcase, children } = props
  const pathname = usePathname()
  const isInDevice = useIsInDevice()
  const isInPreviewRoom = useIsInPreviewRoom()
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)

  const entry = findEntry(pathname)
  const playground = entry && cataloguePlaygrounds[entry.href]
  const linkedChoices = useLinkedChoices(playground ?? null)
  const shownPiece = showcase ?? <GallerySample />
  const sourceFileName = reference.installCommand.split(' ').at(-1)

  if (isInPreviewRoom) {
    const name = props.previewPath.replace('/preview/', '')

    return <RoomPiece name={name}>{shownPiece}</RoomPiece>
  }

  if (isInDevice) {
    return <DevicePiece playground={playground ?? null} showcase={shownPiece} />
  }

  let pageSections = sectionsWithoutAnswers

  if (answers != null) {
    pageSections = sectionsWithAnswers
  }

  function toggleSettings() {
    setIsSettingsOpen(isSettingsOpen == false)
  }

  function trySettings() {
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
        playground={playground ?? null}
        showcase={shownPiece}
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
            sourceAddress={`${sourceFolderUrl}/${sourceFileName}.tsx`}
            title={title}
          />
        </PageSectionBlock>
      </WindowBox>
    </View>
  )
}

function findEntry(pathname: string) {
  return pickLiveEntries(catalogueEntries).find(function hasPath(entry) {
    return entry.href == pathname
  })
}

function listTriableNames(playground: Playground | null | undefined) {
  if (playground == null) {
    return []
  }

  return listPanelSettings(playground).map(function readName(setting) {
    return setting.name
  })
}

function GallerySample() {
  const shownEntry = findEntry(usePathname())

  if (shownEntry == null) {
    return null
  }

  const Sample = catalogueSamples[shownEntry.href]

  return (
    <View style={looks.gallerySample}>
      <Sample />
    </View>
  )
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
  gallerySample: {
    width: '100%',
    maxWidth: 320,
    minHeight: 200,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: design.background,
    boxShadow: docsColors.sheetShadow,
  },
})

const installAndUseLooks: WindowLook[] = [
  {
    below: narrowestWindowWithTopLinks,
    look: { flexDirection: 'column', gap: 0 },
  },
]
