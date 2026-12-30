import { StyleSheet } from 'react-native'

import { StatusButton } from '../buttons/status-button'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Announcement } from '../device/announcement'
import { PlusIcon } from '../icons/single/plus-glyph'
import { TagIcon } from '../icons/single/tag-glyph'
import { CrossFade } from '../motion/cross-fade'
import { Entrance } from '../motion/entrance'
import { ScreenField } from '../screens/screen-field'
import { Text } from '../words-and-labels/text'
import {
  CouponAddLine,
  type CouponFieldProps,
  useCouponField,
} from './coupon-field-parts'
import { CouponTicket } from './coupon-field-ticket'

export type { CouponFieldWords } from './coupon-field-parts'
export type { Coupon, CouponAnswer } from './coupon-field-rules'

export function CouponField(settings: CouponFieldProps) {
  const styles = useStyles(createStyles)
  const coupon = useCouponField(settings)

  function showView() {
    switch (coupon.view) {
      case 'closed':
        return (
          <CouponAddLine
            label={coupon.words.add}
            pressedStyle={styles.pressed}
            style={styles.add}
            onPress={coupon.openField}
          >
            <TagIcon color="mutedForeground" height={18} width={18} />
            <Text style={styles.addWords}>{coupon.words.add}</Text>
            <PlusIcon color="mutedForeground" height={16} width={16} />
          </CouponAddLine>
        )

      case 'field':
        return (
          <ScreenField
            {...coupon.field}
            end={
              <StatusButton
                {...coupon.applyButton}
                entrance="none"
                style={styles.apply}
              />
            }
          />
        )

      case 'ticket':
        return coupon.ticket && <CouponTicket {...coupon.ticket} />
    }
  }

  return (
    <Entrance preset={settings.entrance} style={[styles.whole, settings.style]}>
      <CrossFade name={coupon.view}>{showView()}</CrossFade>
      <Announcement words={coupon.spokenWords} />
      <Announcement words={coupon.ticketProblem} />
    </Entrance>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    whole: {
      alignSelf: 'stretch',
    },
    apply: {
      marginEnd: 8,
    },
    add: {
      minHeight: 48,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: 14,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    pressed: {
      backgroundColor: design.accent,
    },
    addWords: {
      flex: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
  })

  return styles
}

prepareStyles(createStyles)
