import { StyleSheet, View } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { Icon, type IconName } from '../../icons/icon/icon'
import { Text } from '../../words-and-labels/text/text'
import { ProblemLine } from '../order-screen-parts'
import { ScreenButton } from '../screen-button'
import { ScreenFrame } from '../screen-frame'
import { RecoveryCodes } from '../two-factor-screen/key'
import { type BackupCodesProps, useBackupCodes } from './parts'

// The page with the codes that are shown once: copy them, save them, go on.
export function BackupCodes(settings: BackupCodesProps) {
  const styles = useStyles(createStyles)
  const backup = useBackupCodes(settings)

  return (
    <ScreenFrame
      footer={
        <>
          <View accessibilityLiveRegion="polite">
            {backup.warning != null && (
              <Text style={styles.warning}>{backup.warning}</Text>
            )}
          </View>
          <ScreenButton {...backup.nextButton} />
        </>
      }
      insets={settings.insets}
      line={backup.words.recoveryLine}
      style={settings.style}
      title={backup.words.recoveryTitle}
    >
      <RecoveryCodes
        codes={settings.codes}
        label={backup.words.recoveryCodes}
      />

      <View style={styles.keepWays}>
        {backup.copy != null && (
          <ScreenButton
            label={backup.copy.label}
            sign={<KeepSign icon="copy" isKept={backup.copy.isDone} />}
            variant="outline"
            onPress={backup.copy.press}
          />
        )}
        {backup.save != null && (
          <ScreenButton
            isWaiting={backup.save.isWaiting}
            label={backup.save.label}
            sign={<KeepSign icon="download" isKept={backup.save.isDone} />}
            variant="outline"
            onPress={backup.save.press}
          />
        )}
        {backup.problem != null && <ProblemLine message={backup.problem} />}
      </View>
    </ScreenFrame>
  )
}

interface KeepSignProps {
  icon: IconName
  isKept: boolean
}

// Turns into a tick once it was done.
function KeepSign({ icon, isKept }: KeepSignProps) {
  const design = useDesign()
  let shownIcon = icon

  if (isKept) {
    shownIcon = 'check'
  }

  return (
    <Icon color={design.foreground} height={18} name={shownIcon} width={18} />
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    keepWays: {
      gap: 10,
    },
    warning: {
      color: design.foreground,
      fontSize: 15,
      lineHeight: 21,
      textAlign: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)
