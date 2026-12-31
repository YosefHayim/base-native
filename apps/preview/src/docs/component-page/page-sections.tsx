import type { ReactNode } from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'

import {
  type Answers,
  ComponentAnswers,
  ComponentQuestions,
  type Question,
} from '@/docs/answers/component-answers'
import { sourceFolderUrl } from '@/docs/shell/docs-urls'
import { docsColors } from '@/docs/theme/docs-colors'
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
import { CodeText } from './code-box'
import type { ComponentReference } from './component-page'
import { CopyCodeButton } from './copy-code-button'
import { findSourceFile } from './facts'
import { InstallSection } from './install-section'
import { PageEnd, SimilarComponents } from './page-end'
import { ANSWERS_ID, QUESTIONS_ID } from './page-section-ids'

export interface PageSectionsProps {
  title: string
  reference: ComponentReference
  answers: Answers | undefined
  askedQuestions: readonly Question[] | undefined
  // The settings of the list that can be tried on the stage.
  triableNames: string[]
  examples: ReactNode
  onTry: () => void
}

// Everything below the stage of a component page. It wakes up after the stage.
export function PageSections({
  title,
  reference,
  answers,
  askedQuestions,
  triableNames,
  examples,
  onTry,
}: PageSectionsProps) {
  const sourceFile = findSourceFile(reference.installCommand)

  return (
    <WindowBox
      id="component-content"
      style={styles.content}
      windowLooks={pageSideLooks}
    >
      <WindowBox
        id="install-and-use"
        style={styles.installAndUse}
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
        {examples}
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
          triableNames={triableNames}
          onTry={onTry}
        />
      </PageSectionBlock>

      {askedQuestions != null && (
        <PageSectionBlock id={QUESTIONS_ID} title={en.sectionQuestions}>
          <ComponentQuestions questions={askedQuestions} />
        </PageSectionBlock>
      )}

      <PageSectionBlock id="similar" title={en.similarTitle}>
        <SimilarComponents />
        <PageEnd
          sourceAddress={`${sourceFolderUrl}/${sourceFile}`}
          title={title}
        />
      </PageSectionBlock>
    </WindowBox>
  )
}

interface PageSectionBlockProps {
  id: string
  title: string
  children: ReactNode
}

function PageSectionBlock({ id, title, children }: PageSectionBlockProps) {
  return (
    <View id={id} style={styles.section}>
      <Text aria-level={2} role="heading" style={styles.sectionTitle}>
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
    <View style={styles.usage}>
      <ScrollView
        contentContainerStyle={styles.usageCode}
        style={styles.usagePlace}
        tabIndex={0}
        testID="code-scroll"
      >
        <CodeText sample={sample} />
      </ScrollView>
      <View style={styles.usageCopy}>
        <CopyCodeButton
          copiedLabel={en.copiedCode}
          label={en.copyCode}
          sample={sample}
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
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
