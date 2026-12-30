import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'

import copy from '@/copy/your-code.json'
import componentFacts from '@/docs/catalogue/component-facts.json'
import { CommandLine } from '@/docs/component-page/command-line'
import { GuidePage } from '@/docs/guide/guide-page'
import {
  GuideCode,
  GuideLink,
  GuideSection,
  GuideText,
} from '@/docs/guide/guide-text'
import { githubUrl } from '@/docs/shell/docs-urls'
import { docsColors, pickCodeFont } from '@/docs/theme/docs-colors'

import { ChangePlaces } from './change-places'
import { UpdateCases } from './update-cases'

const sections = [
  { id: 'files', title: copy.lands.title },
  { id: 'change', title: copy.change.title },
  { id: 'update', title: copy.update.title },
  { id: 'remove', title: copy.remove.title },
  { id: 'package', title: copy.package.title },
]

const buttonFacts = componentFacts.byInstallCommand['npx touchmade add button']

const landsLines = copy.lands.lines.map(function fillCount(line) {
  return line.replace('{files}', String(buttonFacts.files))
})

export function YourCodeGuide() {
  return (
    <GuidePage
      lead={copy.lead}
      searchTitle={copy.searchTitle}
      sections={sections}
      title={copy.title}
    >
      <GuideSection id="files" title={copy.lands.title}>
        <GuideText lines={landsLines} />
        <CopiedFolder />
      </GuideSection>

      <GuideSection id="change" title={copy.change.title}>
        <GuideText lines={[copy.change.line]} />
        <ChangePlaces />
      </GuideSection>

      <GuideSection id="update" title={copy.update.title}>
        <GuideText lines={copy.update.lines} />
        <CommandLine command={copy.update.command} />
        <UpdateCases />
        <GuideText lines={copy.update.after} />
        <GuideLink href={`${githubUrl}/releases`} label={copy.update.link} />
      </GuideSection>

      <GuideSection id="remove" title={copy.remove.title}>
        <GuideText lines={copy.remove.lines} />
        <CommandLine command={copy.remove.command} />
        <GuideText lines={[copy.remove.after]} />
      </GuideSection>

      <GuideSection id="package" title={copy.package.title}>
        <GuideText lines={copy.package.lines} />
        <CommandLine command={copy.package.command} />
        <GuideCode sample={copy.package.code} />
      </GuideSection>
    </GuidePage>
  )
}

function CopiedFolder() {
  const { mainFiles, helperFiles } = copy.lands
  const namedFileCount = mainFiles.length + helperFiles.length
  const otherFileCount = buttonFacts.files - namedFileCount
  const otherFiles = copy.lands.moreFiles.replace(
    '{count}',
    String(otherFileCount),
  )

  return (
    <View style={styles.folder}>
      <View style={styles.folderName}>
        <Icon height={18} name="folder" width={18} />
        <Text style={styles.fileName} testID="guide-file">
          {copy.lands.folder}
        </Text>
      </View>
      <View style={styles.columns}>
        <View style={styles.column}>
          <Text style={styles.columnTitle}>{copy.lands.yourFiles}</Text>
          {mainFiles.map(showFile)}
        </View>
        <View style={styles.column}>
          <Text style={styles.columnTitle}>{copy.lands.smallFiles}</Text>
          {helperFiles.map(showFile)}
          <Text style={styles.otherFiles} testID="guide-item">
            {otherFiles}
          </Text>
        </View>
      </View>
    </View>
  )
}

function showFile(fileName: string) {
  return (
    <View key={fileName} style={styles.file}>
      <Icon color="mutedForeground" height={15} name="file-text" width={15} />
      <Text style={styles.fileName} testID="guide-item">
        {fileName}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  folder: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 22,
    borderCurve: 'continuous',
    backgroundColor: docsColors.stage,
  },
  folderName: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: docsColors.hairline,
    backgroundColor: docsColors.surface,
  },
  columns: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 32,
    rowGap: 28,
    padding: 24,
  },
  column: {
    flexGrow: 1,
    flexBasis: 230,
    gap: 10,
  },
  columnTitle: {
    marginBottom: 2,
    color: design.mutedForeground,
    fontSize: 13.5,
    lineHeight: 20,
  },
  file: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  fileName: {
    color: design.foreground,
    fontFamily: pickCodeFont(),
    fontSize: 13.5,
    lineHeight: 22,
  },
  otherFiles: {
    paddingStart: 24,
    color: design.mutedForeground,
    fontSize: 13.5,
    lineHeight: 22,
  },
})
