import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from 'touchmade/sidebar'

import copy from '@/copy/sidebar.json'
import { docsColors } from '@/docs/theme/docs-colors'

interface Folder {
  name: string
  notes: readonly string[]
}

interface FolderButtonProps {
  folderName: string
  isChosen: boolean
  onChoose: (folderName: string) => void
}

export function SidebarShowcase() {
  const [chosenName, setChosenName] = useState('Recipes')
  const chosenFolder = copy.showcaseFolders.find(function isChosen(folder) {
    return folder.name == chosenName
  })

  function showFolderButton(folder: Folder) {
    return (
      <FolderButton
        folderName={folder.name}
        isChosen={folder.name == chosenName}
        key={folder.name}
        onChoose={setChosenName}
      />
    )
  }

  return (
    <View style={styles.window}>
      <SidebarProvider style={styles.frame}>
        <Sidebar entrance="none">
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel style={styles.groupLabel}>
                {copy.showcaseGroup}
              </SidebarGroupLabel>
              <SidebarMenu>
                {copy.showcaseFolders.map(showFolderButton)}
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>

        <SidebarInset style={styles.page}>
          <SidebarTrigger style={styles.trigger}>
            {copy.showcaseToggle}
          </SidebarTrigger>
          <Text style={styles.title}>{chosenName}</Text>
          {chosenFolder?.notes.map(showNote)}
        </SidebarInset>
      </SidebarProvider>
    </View>
  )
}

function FolderButton({ folderName, isChosen, onChoose }: FolderButtonProps) {
  const sidebar = useSidebar()

  function handlePress() {
    onChoose(folderName)
    sidebar.setOpenMobile(false)
  }

  return (
    <SidebarMenuItem>
      <SidebarMenuButton active={isChosen} onPress={handlePress}>
        {folderName}
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}

function showNote(note: string, position: number) {
  const hasLineAbove = position > 0

  return (
    <Text key={note} style={[styles.note, hasLineAbove && styles.lineAbove]}>
      {note}
    </Text>
  )
}

const styles = StyleSheet.create({
  window: {
    width: '100%',
    maxWidth: 640,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: design.background,
    boxShadow: docsColors.sheetShadow,
  },
  frame: {
    minHeight: 300,
  },
  // As tall as the button beside it, so their words sit on one line.
  groupLabel: {
    lineHeight: 36,
  },
  page: {
    padding: 20,
    paddingTop: 16,
    gap: 4,
  },
  trigger: {
    paddingHorizontal: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: design.radiusMedium,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
    marginBottom: 8,
  },
  note: {
    color: design.foreground,
    fontSize: 15,
    paddingVertical: 8,
  },
  lineAbove: {
    borderTopWidth: 1,
    borderTopColor: design.border,
  },
})
