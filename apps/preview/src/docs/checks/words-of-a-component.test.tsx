import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { AppBar } from 'touchmade/app-bar'
import {
  CodeBlock,
  CodeBlockContent,
  CodeBlockCopyButton,
} from 'touchmade/code-block'
import { DesignProvider } from 'touchmade/design-provider'
import { FileUpload } from 'touchmade/file-upload'
import { HeaderNavigation } from 'touchmade/header-navigation'
import { createLanguage } from 'touchmade/language'
import { Metric } from 'touchmade/metric'
import { PaginationAdvanced, PaginationButtonGroup } from 'touchmade/pagination'
import { ProgressSteps } from 'touchmade/progress-steps'
import { SpeedDial } from 'touchmade/speed-dial'
import { TabBar } from 'touchmade/tab-bar'
import { TreeView } from 'touchmade/tree-view'
import { UtilityButton, UtilityCloseButton } from 'touchmade/utility-buttons'
import { describe, expect, test } from 'vitest'

const hebrew = createLanguage({
  words: {
    shared: {
      close: 'סגירה',
      copy: 'העתקה',
      tryAgain: 'לנסות שוב',
    },
    pagination: {
      next: 'הבא',
      previous: 'הקודם',
      pageOfPages(page, lastPage) {
        return `עמוד ${page} מתוך ${lastPage}`
      },
    },
    progressSteps: { currentStep: 'השלב הנוכחי' },
    headerNavigation: { menu: 'תפריט', currentSection: 'האזור הנוכחי' },
    fileUpload: { addFile: 'הוספת קובץ', failed: 'נכשל' },
    speedDial: { openActions: 'פתיחת הפעולות' },
    utilityButton: { edit: 'עריכה' },
  },
})

const SAMPLE_CODE = 'pnpm dev'

function leaveFile() {}

const COMPONENTS_WITH_WORDS = [
  {
    name: 'pagination',
    component: (
      <>
        <PaginationAdvanced pageLabels={['1', '2', '3']} />
        <PaginationButtonGroup pageLabels={['1', '2', '3']} />
      </>
    ),
    english: ['Previous', 'Next', 'Page 1 of 3'],
    hebrew: ['הקודם', 'הבא', 'עמוד 1 מתוך 3'],
  },
  {
    name: 'progress steps',
    component: <ProgressSteps steps={[{ id: 'draft', name: 'Draft' }]} />,
    english: ['Current step Draft'],
    hebrew: ['השלב הנוכחי Draft'],
  },
  {
    name: 'header navigation',
    component: (
      <HeaderNavigation
        links={[{ name: 'Rides' }]}
        primaryAction="Add ride"
        productName="Northside Cycling"
      />
    ),
    english: ['Menu', 'Current section, Rides'],
    hebrew: ['תפריט', 'האזור הנוכחי, Rides'],
  },
  {
    name: 'file upload',
    component: (
      <FileUpload
        files={[
          {
            id: 'train',
            name: 'train.pdf',
            kind: 'pdf',
            byteCount: 188416,
            progress: 40,
            status: 'failed',
          },
        ]}
        onPress={leaveFile}
        onRemove={leaveFile}
        onRetry={leaveFile}
      />
    ),
    english: ['Add a file', 'Failed', 'Try again'],
    hebrew: ['הוספת קובץ', 'נכשל', 'לנסות שוב'],
  },
  {
    name: 'speed dial',
    component: <SpeedDial buttons={[{ icon: 'plus', label: 'Add' }]} />,
    english: ['Open the actions'],
    hebrew: ['פתיחת הפעולות'],
  },
  {
    name: 'utility buttons',
    component: (
      <>
        <UtilityButton action="edit" />
        <UtilityCloseButton />
      </>
    ),
    english: ['Edit', 'Close'],
    hebrew: ['עריכה', 'סגירה'],
  },
  {
    name: 'code block',
    component: (
      <CodeBlock>
        <CodeBlockCopyButton />
        <CodeBlockContent>{SAMPLE_CODE}</CodeBlockContent>
      </CodeBlock>
    ),
    english: ['Copy'],
    hebrew: ['העתקה'],
  },
]

function writePage(component: ReactNode) {
  return renderToStaticMarkup(<DesignProvider>{component}</DesignProvider>)
}

function writeHebrewPage(component: ReactNode) {
  return renderToStaticMarkup(
    <DesignProvider language={hebrew}>{component}</DesignProvider>,
  )
}

describe('a component says its usual words by itself', function describeWords() {
  test.each(COMPONENTS_WITH_WORDS)(
    '$name, in English and in the language of the app',
    function sayOwnWords({ component, english, hebrew: hebrewWords }) {
      const englishPage = writePage(component)
      const hebrewPage = writeHebrewPage(component)

      for (const word of english) {
        expect(englishPage).toContain(word)
      }

      for (const word of hebrewWords) {
        expect(hebrewPage).toContain(word)
      }
    },
  )

  test('the words of the app come first, also empty ones', function keepWordsOfApp() {
    const page = writeHebrewPage(
      <PaginationButtonGroup
        nextLabel=""
        pageLabels={['1', '2']}
        previousLabel="Newer"
      />,
    )

    expect(page).toContain('Newer')
    expect(page).not.toContain('הבא')
  })
})

describe('what a component does not have', function describeMissingParts() {
  test('a figure alone leaves no menu and no drawing behind', function showFigureOnly() {
    const page = writePage(<Metric figure="4,318" label="Readers" />)

    expect(page).toContain('4,318')
    expect(page).not.toContain('role="button"')
    expect(page).not.toContain('<svg')
  })

  test('a branch without rows under it does not open', function showLeaf() {
    const page = writePage(
      <TreeView
        defaultOpen
        branches={[{ label: 'Weddings', children: [{ label: 'Contract' }] }]}
      />,
    )
    const branchesThatOpen = page.split('aria-expanded').length - 1

    expect(page).toContain('Contract')
    expect(branchesThatOpen).toBe(1)
  })

  test('a tab shows no number, and a command of a bar can be pressed', function showBars() {
    const tabs = writePage(
      <TabBar tabs={[{ name: 'home', label: 'Home', icon: 'home' }]} />,
    )
    const bar = writePage(
      <AppBar commands={[{ icon: 'search', label: 'Search' }]} title="Inbox" />,
    )

    expect(tabs).not.toContain('unread')
    expect(bar).toContain('Search')
    expect(bar).not.toContain('aria-disabled="true"')
  })
})
