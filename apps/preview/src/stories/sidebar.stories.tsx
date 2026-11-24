import type { Meta, StoryObj } from '@storybook/react-native'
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
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/sidebar.json'

const previewMinHeight = 280

function SidebarStory() {
  return (
    <SidebarProvider style={looks.frame}>
      <Sidebar>
        <SidebarHeader>
          <Text style={looks.header}>{copy.header}</Text>
        </SidebarHeader>

        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton>{copy.firstPage}</SidebarMenuButton>
            </SidebarMenuItem>

            <SidebarMenuItem>
              <SidebarMenuButton>{copy.secondPage}</SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>

      <SidebarInset style={looks.inset}>
        <SidebarTrigger />
        <Text style={looks.page}>{copy.pageTitle}</Text>
      </SidebarInset>
    </SidebarProvider>
  )
}

const meta = {
  title: 'Sidebar',
  component: SidebarStory,
} satisfies Meta<typeof SidebarStory>

export default meta

type Story = StoryObj<typeof meta>

export const Composed: Story = {}

const looks = StyleSheet.create({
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
