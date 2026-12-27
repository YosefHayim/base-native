import { design } from 'base-native/design'
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from 'base-native/sidebar'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/sidebar.json'

import { FittedSample } from './sample-frame'

export function SidebarSample() {
  return (
    <FittedSample
      sampleHeight={sidebarSampleHeight}
      sampleWidth={sidebarColumnWidth}
    >
      <SidebarProvider>
        <Sidebar entrance="none">
          <SidebarHeader>
            <Text style={looks.header}>{copy.header}</Text>
          </SidebarHeader>

          <SidebarContent>
            <SidebarMenu>{sidebarPages.map(showSidebarPage)}</SidebarMenu>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>
    </FittedSample>
  )
}

// Expanded column in the sidebar control.
const sidebarColumnWidth = 256
const sidebarPageCount = 2
const sidebarMenuGapCount = sidebarPageCount - 1
const sidebarHeaderHeight = design.actionGap * 2 + design.controlHeight
const sidebarMenuHeight =
  sidebarPageCount * design.controlHeightSmall +
  sidebarMenuGapCount * design.captionGap
const sidebarContentPadding = design.actionGap * 2
const sidebarSampleHeight =
  sidebarHeaderHeight + sidebarMenuHeight + sidebarContentPadding

const looks = StyleSheet.create({
  header: {
    color: design.foreground,
    fontSize: design.labelSize,
    fontWeight: '600',
  },
})

function showSidebarPage(pageName: string) {
  return (
    <SidebarMenuItem key={pageName}>
      <SidebarMenuButton>{pageName}</SidebarMenuButton>
    </SidebarMenuItem>
  )
}

const sidebarPages = [copy.firstPage, copy.secondPage]
