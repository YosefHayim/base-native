import { createElement } from 'react'
import { View } from 'react-native'

// The library measures the window after the page is drawn, and tells every part
// of the page about it. React then draws the parts anew that still wait for their
// script. Nothing on the website asks for these numbers: SafeAreaView keeps its
// distance from the edges with a rule of the browser.
/**
 * @param {{
 *   children?: import('react').ReactNode
 *   style?: import('react-native').ViewProps['style']
 * }} props
 */
export function NativeSafeAreaProvider({ children, style }) {
  return createElement(View, { style }, children)
}
