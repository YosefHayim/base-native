import { FileBrowser } from 'base-native/file-browser'
import { StyleSheet } from 'react-native'

import { studioFiles } from '@/pages/file-browser-files'

const shownFiles = studioFiles.filter(function isShown(file) {
  return file.id != 'scans' && file.id != 'rules'
})

export function FileBrowserSample() {
  return (
    <FileBrowser
      defaultLayout="grid"
      entries={shownFiles}
      style={looks.browser}
    />
  )
}

const looks = StyleSheet.create({
  browser: {
    width: 220,
  },
})
