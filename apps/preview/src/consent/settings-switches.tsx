import { StyleSheet, Text } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { Switch } from 'touchmade/switch'

import { HoverLink } from '@/docs/shell/hover-link'

import { purposeIds } from './purposes'
import type { Consent } from './use-consent'
import { words } from './words'

interface SettingsSwitchesProps {
  consent: Consent
}

// One switch for each purpose, all off until somebody turns them on.
export function SettingsSwitches({ consent }: SettingsSwitchesProps) {
  return (
    <div className="consent-settings" inert={consent.isSettingsOpen == false}>
      <div className="consent-settings-room">
        <div className="consent-purposes">
          {purposeIds.map(function showPurpose(purposeId) {
            const { title, line } = words.purposes[purposeId]

            return (
              <div className="consent-purpose" key={purposeId}>
                <div>
                  <h3>{title}</h3>
                  <p>{line}</p>
                </div>
                <Switch
                  checked={consent.switchedIds.includes(purposeId)}
                  entrance="none"
                  label={title}
                  onCheckedChange={function switchThis() {
                    consent.togglePurpose(purposeId)
                  }}
                />
              </div>
            )
          })}
        </div>

        <div className="consent-more">
          <p>{words.change}</p>
          <HoverLink
            hoveredStyle={styles.hoveredLink}
            href="/privacy"
            style={styles.link}
          >
            <Text style={styles.linkLabel}>{words.privacy}</Text>
          </HoverLink>
        </div>

        <div className="consent-save">
          <Button
            disabled={consent.hasSwitched == false}
            entrance="none"
            label={words.save}
            style={styles.save}
            variant="outline"
            onPress={consent.saveChoice}
          />
        </div>
      </div>
    </div>
  )
}

const styles = StyleSheet.create({
  // As high as the two answers beside it.
  save: {
    minHeight: 44,
  },
  link: {
    minHeight: 32,
    justifyContent: 'center',
    borderRadius: 4,
  },
  hoveredLink: {
    opacity: 0.6,
  },
  linkLabel: {
    color: design.foreground,
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 20,
    textDecorationLine: 'underline',
  },
})
