import {
  Sidebar,
  SidebarContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from 'base-native/sidebar'

import copy from '@/copy/sidebar.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const looks = {
  screen: { height: 320 },
}

export const sidebarPlayground = createPlayground({
  control: Sidebar,
  apiRows: copy.api,
  importsByPath: {
    'base-native/sidebar': {
      Sidebar,
      SidebarContent,
      SidebarGroupLabel,
      SidebarHeader,
      SidebarInset,
      SidebarMenu,
      SidebarMenuButton,
      SidebarMenuItem,
      SidebarProvider,
      SidebarTrigger,
    },
  },
  start: (
    <SidebarProvider style={looks.screen}>
      <Sidebar
        railMarks={[
          { mark: copy.railInbox, name: copy.firstPage },
          { mark: copy.railReports, name: copy.secondPage },
        ]}
        selectedRailName={copy.firstPage}
        onRailPress={changesSetting('selectedRailName')}
      >
        <SidebarHeader>
          <SidebarGroupLabel>{copy.header}</SidebarGroupLabel>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton active>{copy.firstPage}</SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton>{copy.secondPage}</SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton>{copy.thirdPage}</SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <SidebarTrigger>{copy.showcaseToggle}</SidebarTrigger>
      </SidebarInset>
    </SidebarProvider>
  ),
  leavesOut: ['selectedRailName'],
  isWide: true,
})
