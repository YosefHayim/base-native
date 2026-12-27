import { theme } from 'base-native/theme'
import { usePathname } from 'expo-router'
import type { ReactNode } from 'react'
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native'

import en from '../en.json'
import type { ApiRow } from './api-parts'
import { ApiTable } from './api-table'
import { catalogueEntries, pickLiveEntries } from './catalogue'
import { cataloguePlaygrounds } from './catalogue-playgrounds'
import { catalogueSamples } from './catalogue-samples'
import { CodeBox } from './code-box'
import { ComponentNeighbors } from './component-neighbors-bar'
import { docsColors } from './docs-colors'
import { sourceFolderUrl } from './docs-urls'
import { HoverLink } from './hover-link'
import { InstallSection } from './install-section'
import { OnThisPage, type PageSection } from './on-this-page'
import { PageLinksColumn } from './page-links-column'
import { PageTitle } from './page-title'
import { PlaygroundSection } from './playground-section/playground-section'
import { WindowBox } from './window-box'
import type { WindowLook } from './window-look'
import { narrowestTablet } from './window-widths'

const windowWidthWithPageLinks = 1240

const showcaseLooks: WindowLook[] = [
  { below: narrowestTablet, look: { paddingInline: 12 } },
]

export interface ComponentReference {
  apiRows: readonly ApiRow[]
  codeSample: string
  installCommand: string
  manualImport: string
}

interface ComponentPageProps {
  title: string
  description: string
  previewPath: string
  reference: ComponentReference
  showcase?: ReactNode
  children: ReactNode
}

interface PageSectionBlockProps {
  section: PageSection
  children: ReactNode
}

const previewSection = { id: 'preview', title: en.sectionPreview }
const installSection = { id: 'installation', title: en.referenceInstall }
const usageSection = { id: 'usage', title: en.referenceCode }
const playgroundSection = { id: 'playground', title: en.sectionPlayground }
const examplesSection = { id: 'examples', title: en.sectionExamples }
const apiSection = { id: 'api-reference', title: en.referenceApi }

const pageSectionsWithPlayground = [
  previewSection,
  installSection,
  usageSection,
  playgroundSection,
  examplesSection,
  apiSection,
]

const pageSections = pageSectionsWithPlayground.filter(
  function isOnEveryPage(section) {
    return section.id != playgroundSection.id
  },
)

export function ComponentPage({
  title,
  description,
  reference,
  showcase,
  children,
}: ComponentPageProps) {
  const viewport = useWindowDimensions()
  const hasPageLinks = viewport.width >= windowWidthWithPageLinks
  const sourceFileName = reference.installCommand.split(' ').at(-1)
  const entry = useShownEntry()
  const playground = entry && cataloguePlaygrounds[entry.href]

  return (
    <View style={looks.columns}>
      <PageTitle title={title} />

      <View style={looks.page}>
        <View style={looks.heading}>
          <Text aria-level={1} role="heading" style={looks.title}>
            {title}
          </Text>
          <Text style={looks.description}>{description}</Text>

          <HoverLink
            href={`${sourceFolderUrl}/${sourceFileName}.tsx`}
            hoveredStyle={looks.hoveredSourceLink}
            style={looks.sourceLink}
          >
            <Text style={looks.sourceLinkLabel}>{en.viewSource}</Text>
          </HoverLink>
        </View>

        <WindowBox
          id={previewSection.id}
          style={looks.showcase}
          windowLooks={showcaseLooks}
        >
          {showcase ?? <GallerySample />}
        </WindowBox>

        <PageSectionBlock section={installSection}>
          <InstallSection
            manualImport={reference.manualImport}
            npmCommand={reference.installCommand}
          />
        </PageSectionBlock>

        <PageSectionBlock section={usageSection}>
          <CodeBox sample={reference.codeSample} />
        </PageSectionBlock>

        {playground != null && (
          <PageSectionBlock section={playgroundSection}>
            <PlaygroundSection playground={playground} />
          </PageSectionBlock>
        )}

        <PageSectionBlock section={examplesSection}>
          {children}
        </PageSectionBlock>

        <PageSectionBlock section={apiSection}>
          <ApiTable controlName={title} rows={reference.apiRows} />
        </PageSectionBlock>

        <ComponentNeighbors />
      </View>

      {hasPageLinks && (
        <PageLinksColumn>
          {playground == null && <OnThisPage sections={pageSections} />}
          {playground != null && (
            <OnThisPage sections={pageSectionsWithPlayground} />
          )}
        </PageLinksColumn>
      )}
    </View>
  )
}

function useShownEntry() {
  const pathname = usePathname()

  return pickLiveEntries(catalogueEntries).find(function hasPath(entry) {
    return entry.href == pathname
  })
}

function GallerySample() {
  const shownEntry = useShownEntry()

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

function PageSectionBlock({ section, children }: PageSectionBlockProps) {
  return (
    <View id={section.id} style={looks.section}>
      <Text aria-level={2} role="heading" style={looks.sectionTitle}>
        {section.title}
      </Text>
      {children}
    </View>
  )
}

const looks = StyleSheet.create({
  columns: {
    width: '100%',
    maxWidth: 1000,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 64,
  },
  page: {
    flex: 1,
    minWidth: 0,
    maxWidth: 760,
    gap: 36,
  },
  heading: {
    alignItems: 'flex-start',
    gap: 12,
  },
  title: {
    color: theme.foreground,
    fontSize: 40,
    fontWeight: '600',
    letterSpacing: -1.2,
    lineHeight: 46,
  },
  description: {
    maxWidth: 620,
    color: theme.mutedForeground,
    fontSize: 17,
    lineHeight: 27,
  },
  sourceLink: {
    minHeight: 44,
    justifyContent: 'center',
    marginStart: -10,
    marginVertical: -8,
    paddingHorizontal: 10,
    borderRadius: theme.radiusMedium,
  },
  hoveredSourceLink: {
    backgroundColor: docsColors.accentSoft,
  },
  sourceLinkLabel: {
    color: docsColors.accent,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  showcase: {
    minHeight: 340,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    paddingHorizontal: 20,
    paddingVertical: 40,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 20,
    borderCurve: 'continuous',
    backgroundColor: docsColors.stage,
  },
  gallerySample: {
    width: '100%',
    maxWidth: 320,
    minHeight: 200,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    borderRadius: 16,
    borderCurve: 'continuous',
    backgroundColor: theme.background,
  },
  section: {
    gap: 18,
    paddingTop: 24,
  },
  sectionTitle: {
    color: theme.foreground,
    fontSize: 24,
    fontWeight: '600',
    letterSpacing: -0.5,
  },
})
