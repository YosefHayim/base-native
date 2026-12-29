import { StyleSheet } from 'react-native'
import { FileBrowser } from 'touchmade/file-browser'

import { studioFiles } from '@/examples/lists-and-tables/file-browser-files'

const shownFiles = studioFiles.filter(function isShown(file) {
  return file.id != 'scans' && file.id != 'rules'
})

export function FileBrowserCardPicture() {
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
