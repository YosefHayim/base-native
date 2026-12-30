import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { createDesign, design } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'
import { Switch } from 'touchmade/switch'

import copy from '@/copy/getting-started.json'
import componentFacts from '@/docs/catalogue/component-facts.json'
import {
  CommandLine,
  PackageManagers,
} from '@/docs/component-page/command-line'
import {
  type PackageManager,
  writeInstallCommand,
} from '@/docs/component-page/install-command'
import { GuidePage } from '@/docs/guide/guide-page'
import { GuideScene } from '@/docs/guide/guide-scene'
import {
  GuideCode,
  GuideFile,
  GuideLink,
  GuideSection,
  GuideText,
} from '@/docs/guide/guide-text'
import { githubUrl } from '@/docs/shell/docs-urls'
import { docsColors, pickCodeFont } from '@/docs/theme/docs-colors'
import { usePageTheme } from '@/docs/theme/use-page-theme'

const ERRORS_ID = 'errors'

const sections = [
  { id: 'app', title: copy.needsTitle },
  { id: 'add', title: copy.addTitle },
  { id: 'use', title: copy.useTitle },
  { id: 'phone', title: copy.phoneTitle },
  { id: 'color', title: copy.ownTitle },
  { id: 'monorepo', title: copy.monorepoTitle },
  { id: 'languages', title: copy.languagesTitle },
  { id: ERRORS_ID, title: copy.errorsTitle },
]

// The same choices as in the code beside it.
const blueDesign = createDesign({
  brand: '#2563eb',
  corners: 'round',
  density: 'roomy',
})

const buttonFacts = componentFacts.byInstallCommand['npx touchmade add button']
const firstTime = copy.firstTime.replace('{files}', String(buttonFacts.files))

export function GettingStartedScreen() {
  const [chosenManager, setChosenManager] = useState<PackageManager>('npm')

  return (
    <GuidePage
      lead={copy.lead}
      searchTitle={copy.searchTitle}
      sections={sections}
      title={copy.title}
    >
      <GuideSection id="app" step={1} title={copy.needsTitle}>
        <GuideText lines={[copy.newLine]} />
        <GuideCode sample={copy.newCommand} />
        <GuideText lines={[copy.needsLine]} />
        <CommandLine command={copy.needsCommand} />
        <GuideLink
          href={`/getting-started#${ERRORS_ID}`}
          label={copy.errorsLink}
        />
      </GuideSection>

      <GuideSection id="add" step={2} title={copy.addTitle}>
        <GuideText lines={[copy.addLine]} />
        <PackageManagers chosen={chosenManager} onChoose={setChosenManager} />
        <CommandLine
          command={writeInstallCommand(copy.addCommand, chosenManager)}
        />
        <GuideText lines={[firstTime, copy.filesLine]} />
        <GuideCode sample={copy.files} />
        <GuideText lines={[copy.assistantLine]} />
        <GuideLink href="/with-ai" label={copy.assistantLink} />
      </GuideSection>

      <GuideSection id="use" step={3} title={copy.useTitle}>
        <GuideText lines={[copy.useLine]} />
        <GuideFile code={copy.useCode} name={copy.useFile} />
        <GuideScene
          caption={copy.useCaption}
          href="/components/button"
          id="start-button"
        >
          <Button entrance="none" label={copy.useLabel} />
        </GuideScene>
      </GuideSection>

      <GuideSection id="phone" step={4} title={copy.phoneTitle}>
        <CommandLine command={copy.phoneCommand} />
        <GuideText lines={copy.phoneLines} />
      </GuideSection>

      <GuideSection id="color" step={5} title={copy.ownTitle}>
        <GuideText lines={[copy.ownLine]} />
        <GuideFile code={copy.ownCode} name={copy.ownFile} />
        <BlueControls />
      </GuideSection>

      <GuideSection id="monorepo" title={copy.monorepoTitle}>
        <GuideText lines={copy.monorepoLines} />
      </GuideSection>

      <GuideSection id="languages" title={copy.languagesTitle}>
        <GuideText lines={[copy.datesLine]} />
        <GuideCode sample={copy.datesCode} />
        <GuideText lines={[copy.wordsLine]} />
        <GuideCode sample={copy.wordsCode} />
      </GuideSection>

      <GuideSection id={ERRORS_ID} title={copy.errorsTitle}>
        <GuideText lines={[copy.errorsLine]} />
        <View>{copy.errors.map(showError)}</View>
        <GuideLink href="/your-code#update" label={copy.keptLink} />
        <GuideText lines={[copy.problemLine]} />
        <GuideLink href={`${githubUrl}/issues/new`} label={copy.problemLink} />
      </GuideSection>
    </GuidePage>
  )
}

// The button from before and a switch, in the colors of the code above them.
function BlueControls() {
  const pageTheme = usePageTheme()
  const [isOn, setIsOn] = useState(true)

  return (
    <GuideScene caption={copy.ownLink} href="/design" id="start-colors">
      <DesignProvider colorMode={pageTheme} design={blueDesign}>
        <View style={styles.controls}>
          <Switch
            checked={isOn}
            entrance="none"
            label={copy.ownSwitch}
            onCheckedChange={setIsOn}
          />
          <Button entrance="none" label={copy.useLabel} />
        </View>
      </DesignProvider>
    </GuideScene>
  )
}

interface InstallError {
  id: string
  message: string
  meaning: string
  // Empty where there is nothing to run.
  command: string
}

function showError({ id, message, meaning, command }: InstallError) {
  return (
    <View key={id} style={styles.error}>
      <Text selectable style={styles.message} testID="guide-output">
        {message}
      </Text>
      <GuideText lines={[meaning]} />
      {command != '' && <GuideCode sample={command} />}
    </View>
  )
}

const styles = StyleSheet.create({
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 28,
  },
  error: {
    gap: 14,
    paddingVertical: 28,
    borderTopWidth: 1,
    borderTopColor: docsColors.hairline,
  },
  message: {
    color: design.destructive,
    fontFamily: pickCodeFont(),
    fontSize: 13.5,
    lineHeight: 22,
  },
})
