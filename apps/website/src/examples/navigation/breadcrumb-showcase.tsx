import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Breadcrumb } from 'touchmade/breadcrumb'
import { CrossFade } from 'touchmade/cross-fade'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'

import copy from '@/copy/breadcrumb.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

const wholeWay = [copy.homeFolder, ...copy.folders]

export function BreadcrumbShowcase() {
  const [depth, setDepth] = useState(wholeWay.length)
  const openFolders = wholeWay.slice(0, depth)
  const folder = openFolders.at(-1) ?? copy.homeFolder

  function goBackTo(folderId: string) {
    const position = wholeWay.findIndex(function isFolder({ id }) {
      return id == folderId
    })

    setDepth(position + 1)
  }

  function openNextFolder() {
    setDepth(depth + 1)
  }

  return (
    <ShowcaseSheet>
      <View style={styles.files}>
        <Breadcrumb
          crumbs={openFolders}
          entrance="none"
          onCrumbPress={goBackTo}
        />

        <CrossFade name={folder.id}>
          {folder.rows.map(function showRow(row) {
            return (
              <FileRow
                detail={row.detail}
                isFolder={row.id == wholeWay[depth]?.id}
                key={row.id}
                label={row.label}
                onOpen={openNextFolder}
              />
            )
          })}
        </CrossFade>

        <Text style={styles.hint}>{copy.showcaseHint}</Text>
      </View>
    </ShowcaseSheet>
  )
}

interface FileRowProps {
  label: string
  detail: string
  isFolder: boolean
  onOpen: () => void
}

function FileRow({ label, detail, isFolder, onOpen }: FileRowProps) {
  if (isFolder) {
    return (
      <Pressable accessibilityRole="button" onPress={onOpen} style={styles.row}>
        <Icon color={design.foreground} height={18} name="folder" width={18} />
        <Text style={[styles.name, styles.folderName]}>{label}</Text>
        <Text style={styles.detail}>{detail}</Text>
      </Pressable>
    )
  }

  return (
    <View style={styles.row}>
      <Icon color={design.mutedForeground} height={18} name="file" width={18} />
      <Text numberOfLines={1} style={styles.name}>
        {label}
      </Text>
      <Text style={styles.detail}>{detail}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  files: {
    gap: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    height: 48,
    borderTopWidth: 1,
    borderTopColor: design.border,
  },
  name: {
    flex: 1,
    color: design.foreground,
    fontSize: 15,
  },
  folderName: {
    fontWeight: '600',
  },
  detail: {
    color: design.mutedForeground,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
  hint: {
    marginTop: 8,
    color: design.mutedForeground,
    fontSize: 13,
  },
})
