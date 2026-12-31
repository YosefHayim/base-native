import writeLook from 'react-native-web/dist/exports/StyleSheet/compiler/createReactDOMStyle.js'

const PHONE_FONTS =
  '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif'

// react-native-web writes the font of the phone into every text without a font.
// On the website that is the font of the website. metro.config.js puts this
// file in the place of the one it calls.
/**
 * @param {Record<string, unknown>} style
 * @param {boolean} [isInline]
 */
export default function writeLookInSiteFont(style, isInline) {
  /** @type {{ font?: unknown }} */
  const look = writeLook(style, isInline)

  if (typeof look.font == 'string') {
    look.font = look.font.replace(
      PHONE_FONTS,
      `var(--site-font,${PHONE_FONTS})`,
    )
  }

  return look
}
