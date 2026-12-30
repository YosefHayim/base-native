import { StyleSheet, Text, View } from 'react-native'
import { BrandIcon } from 'touchmade/brand-icon'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'

import copy from '@/copy/site-header.json'
import { CommandLine } from '@/docs/component-page/command-line'
import { githubUrl, npmUrl } from '@/docs/shell/docs-urls'
import en from '@/en.json'
import { MenuBoard, MenuLink, MenuLive } from './menu-parts'

const words = copy.start

export function StartPanel() {
  return (
    <MenuBoard live={<FirstCommand />}>
      <MenuLink
        {...words.steps.why}
        href="/why"
        isWide={true}
        sign={<Icon height={20} name="coffee" width={20} />}
      />
      <MenuLink
        {...words.steps.install}
        href="/getting-started"
        isWide={true}
        sign={<Icon height={20} name="terminal" width={20} />}
      />
      <MenuLink
        {...words.steps.firstScreen}
        href="/first-screen"
        isWide={true}
        sign={<Icon height={20} name="mobile" width={20} />}
      />
      <MenuLink
        {...words.steps.withAi}
        href="/with-ai"
        isWide={true}
        sign={<Icon height={20} name="chat" width={20} />}
      />
      <MenuLink
        {...words.steps.yourCode}
        href="/your-code"
        isWide={true}
        sign={<Icon height={20} name="refresh" width={20} />}
      />
      <MenuLink
        {...words.steps.github}
        href={githubUrl}
        isWide={true}
        sign={<BrandIcon name="github" width={20} />}
      />
      <MenuLink
        {...words.steps.npm}
        href={npmUrl}
        isWide={true}
        sign={<BrandIcon name="npm" width={18} />}
      />
    </MenuBoard>
  )
}

// The command, and the button it brings.
function FirstCommand() {
  return (
    <MenuLive title={words.commandTitle}>
      <View style={styles.first}>
        <Button entrance="none" label={en.buttonPrimary} />
        <View style={styles.command}>
          <CommandLine command={words.command} />
          <Text style={styles.line}>{words.commandLine}</Text>
        </View>
      </View>
    </MenuLive>
  )
}

const styles = StyleSheet.create({
  first: {
    width: 264,
    alignItems: 'center',
    gap: 28,
  },
  command: {
    alignSelf: 'stretch',
    gap: 8,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 12.5,
    lineHeight: 18,
    textAlign: 'center',
  },
})
