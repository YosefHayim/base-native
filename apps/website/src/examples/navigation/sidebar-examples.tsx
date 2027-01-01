import { StyleSheet, Text } from 'react-native'
import { design } from 'touchmade/design'
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from 'touchmade/sidebar'
import copy from '@/copy/sidebar.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const SIMPLE_LAYOUT = 'simple' as const
const DUAL_TIER_LAYOUT = 'dualTier' as const
const NO_ENTRANCE = 'none' as const

const frameMinHeight = 280

type SidebarCaseLayout = typeof SIMPLE_LAYOUT | typeof DUAL_TIER_LAYOUT

interface SidebarCase {
  api: string
  layout: SidebarCaseLayout
  name: string
}

interface SidebarLayoutProps {
  layout: SidebarCaseLayout
}

const railMarks = [
  { mark: copy.railInbox, name: copy.firstPage },
  { mark: copy.railReports, name: copy.secondPage },
  { mark: copy.railSettings, name: copy.thirdPage },
]

const columnPages = [copy.firstPage, copy.secondPage]

const SIDEBAR_CASES: readonly SidebarCase[] = [
  { api: copy.simpleApi, layout: SIMPLE_LAYOUT, name: copy.simpleName },
  { api: copy.dualApi, layout: DUAL_TIER_LAYOUT, name: copy.dualName },
]

function showColumnPage(pageName: string) {
  return (
    <SidebarMenuItem key={pageName}>
      <SidebarMenuButton>{pageName}</SidebarMenuButton>
    </SidebarMenuItem>
  )
}

function SimpleColumn() {
  return (
    <>
      <SidebarHeader>
        <Text style={styles.header}>{copy.header}</Text>
      </SidebarHeader>

      <SidebarContent>
        <SidebarMenu>{columnPages.map(showColumnPage)}</SidebarMenu>
      </SidebarContent>
    </>
  )
}

function SidebarLayout({ layout }: SidebarLayoutProps) {
  const isDualTier = layout == DUAL_TIER_LAYOUT

  if (isDualTier) {
    return (
      <SidebarProvider style={styles.frame}>
        <Sidebar
          selectedRailName={copy.firstPage}
          entrance={NO_ENTRANCE}
          layout={DUAL_TIER_LAYOUT}
          railMarks={railMarks}
        >
          <SimpleColumn />
        </Sidebar>

        <SidebarInset style={styles.inset}>
          <SidebarTrigger style={styles.trigger} />
          <Text style={styles.page}>{copy.pageTitle}</Text>
        </SidebarInset>
      </SidebarProvider>
    )
  }

  return (
    <SidebarProvider style={styles.frame}>
      <Sidebar entrance={NO_ENTRANCE} layout={SIMPLE_LAYOUT}>
        <SimpleColumn />
      </Sidebar>

      <SidebarInset style={styles.inset}>
        <SidebarTrigger style={styles.trigger} />
        <Text style={styles.page}>{copy.pageTitle}</Text>
      </SidebarInset>
    </SidebarProvider>
  )
}

function showSidebarCase(sidebarCase: SidebarCase) {
  return (
    <ExampleCase
      key={sidebarCase.layout}
      api={sidebarCase.api}
      name={sidebarCase.name}
      span="full"
    >
      <SidebarLayout layout={sidebarCase.layout} />
    </ExampleCase>
  )
}

export function SidebarExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.layoutsNote} title={copy.layoutsTitle}>
        {SIDEBAR_CASES.map(showSidebarCase)}
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  frame: {
    alignSelf: 'stretch',
    width: '100%',
    minHeight: frameMinHeight,
  },
  header: {
    color: design.foreground,
    fontSize: design.labelSize,
    fontWeight: '600',
    paddingHorizontal: design.fieldPaddingHorizontal,
  },
  trigger: {
    // Lines the menu icon up with the page title under it.
    marginStart: -10,
  },
  inset: {
    padding: design.dialogPadding,
    gap: design.dialogGap,
  },
  page: {
    color: design.foreground,
    fontSize: design.bodySize,
  },
})
