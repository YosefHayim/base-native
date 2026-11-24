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
} from 'base-native/sidebar'
import { theme } from 'base-native/theme'
import type { ReactElement } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/sidebar.json'

const previewMinHeight = 280

const galleryLayouts = ['simple', 'dualTier'] as const

type GalleryLayout = (typeof galleryLayouts)[number]

const railMarks = [
  { mark: copy.railInbox, name: copy.firstPage },
  { mark: copy.railReports, name: copy.secondPage },
  { mark: copy.railSettings, name: copy.thirdPage },
]

const columnPages = [copy.firstPage, copy.secondPage]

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
        <Text style={looks.header}>{copy.header}</Text>
      </SidebarHeader>

      <SidebarContent>
        <SidebarMenu>{columnPages.map(showColumnPage)}</SidebarMenu>
      </SidebarContent>
    </>
  )
}

function SimpleSidebar() {
  return (
    <SidebarProvider style={looks.frame}>
      <Sidebar>
        <SimpleColumn />
      </Sidebar>

      <SidebarInset style={looks.inset}>
        <SidebarTrigger />
        <Text style={looks.page}>{copy.pageTitle}</Text>
      </SidebarInset>
    </SidebarProvider>
  )
}

function DualTierSidebar() {
  return (
    <SidebarProvider style={looks.frame}>
      <Sidebar
        chosenRailName={copy.firstPage}
        layout="dualTier"
        railMarks={railMarks}
      >
        <SimpleColumn />
      </Sidebar>

      <SidebarInset style={looks.inset}>
        <SidebarTrigger />
        <Text style={looks.page}>{copy.pageTitle}</Text>
      </SidebarInset>
    </SidebarProvider>
  )
}

function showGallerySidebar(layout: GalleryLayout): ReactElement {
  switch (layout) {
    case 'simple':
      return <SimpleSidebar key={layout} />

    case 'dualTier':
      return <DualTierSidebar key={layout} />
  }
}

export function SidebarPreview() {
  const shownSidebars = galleryLayouts.map(showGallerySidebar)

  return <View style={looks.stack}>{shownSidebars}</View>
}

const looks = StyleSheet.create({
  stack: {
    alignSelf: 'stretch',
    gap: theme.dialogGap,
    width: '100%',
  },
  frame: {
    alignSelf: 'stretch',
    minHeight: previewMinHeight,
  },
  header: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
  inset: {
    padding: theme.dialogPadding,
    gap: theme.dialogGap,
  },
  page: {
    color: theme.foreground,
    fontSize: theme.bodySize,
  },
})
