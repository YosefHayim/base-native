import pickTag from 'react-native-web/dist/modules/AccessibilityUtil/propsToAccessibilityComponent.js'

// react-native-web makes an h1 of every heading without a level. That is right
// in an app, where the component is the page. On the website it stands inside a
// page that has a main heading already, so it is a small heading there.
// metro.config.js puts this file in the place of the one it calls.
/** @param {{ 'aria-level'?: number }} props */
export default function pickHeadingTag(props) {
  const tag = pickTag(props)

  if (tag == 'h1' && props['aria-level'] == null) {
    return 'h3'
  }

  return tag
}
