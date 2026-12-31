import { createDesignStyleSheet } from 'touchmade/design'

import { darkMetalColors, lightMetalColors } from '@/devices/device-colors'
import { componentPageRules } from '@/docs/component-page/component-page-rules'
import { guideRules } from '@/docs/guide/guide-rules'
import { headerMenuRules } from '@/docs/header-menu/header-menu-rules'
import { liquidRules } from '@/docs/list-liquid/liquid-rules'
import { newsRules } from '@/docs/news/news-rules'
import { pageTurnRules } from '@/docs/page-turn/page-turn-rules'
import { listChoiceRules } from '@/docs/shell/list-rules'
import { signRules } from '@/docs/signs/sign-rules'
import { scrollRules } from '@/docs/window/scroll-rules'
import { createFontStyleSheet } from '@/site-font/style-sheet'
import {
  darkDeviceColors,
  darkDocsColors,
  darkStageColors,
  lightDeviceColors,
  lightDocsColors,
  lightStageColors,
} from './docs-colors'

// All rules of the website. The build writes them into every page, so no visitor
// loads them a second time as a script: only src/app/+html.tsx, the stories and
// the examples may import this file.
export function installThemeColors() {
  if (typeof document == 'undefined') {
    return
  }

  const current = document.getElementById('tm-design')

  if (current != null) {
    return
  }

  const nextStyle = document.createElement('style')

  nextStyle.id = 'tm-design'
  nextStyle.textContent = createPageStyleSheet()
  document.head.append(nextStyle)
}

export function createPageStyleSheet(): string {
  return [
    createDesignStyleSheet(),
    createFontStyleSheet(),
    createDocsStyleSheet(),
  ].join('')
}

function writeVariables(colors: Record<string, string>): string {
  return Object.entries(colors)
    .map(function writeVariable([colorName, color]) {
      return `--docs-${colorName}:${color}`
    })
    .join(';')
}

function createDocsStyleSheet(): string {
  const lightVariables = writeVariables({
    ...lightDocsColors,
    ...lightDeviceColors,
    ...lightStageColors,
    ...lightMetalColors,
  })

  const darkVariables = writeVariables({
    ...darkDocsColors,
    ...darkDeviceColors,
    ...darkStageColors,
    ...darkMetalColors,
  })

  return [
    `[data-theme-scope=light],:root{${lightVariables}}`,
    `[data-theme-scope=dark],:root[data-theme=dark]{${darkVariables}}`,
    // An answer takes the keyboard to be read aloud. Nobody can press it.
    '[role=status]:focus-visible{outline:none}',
    'body{-webkit-font-smoothing:antialiased}',
    // Keeps what the keyboard reaches below the settings bar of the design page.
    '#design-result *{scroll-margin-top:160px}',
    // React Native styles have no blur, sticky, clip, mask or balanced lines.
    '#docs-top-bar{backdrop-filter:blur(16px)}',
    '#front-page *{scroll-margin-block:80px}',
    ...componentPageRules,
    ...guideRules,
    ...signRules,
    ...liquidRules,
    ...scrollRules,
    ...headerMenuRules,
    ...newsRules,
    ...listChoiceRules,
    // Three boxes a row, or two when three would be narrower than 150 pixels.
    '#theme-effects-wall{display:grid;grid-template-columns:repeat(auto-fill,minmax(max(33% - 11px,min(150px,50% - 8px)),1fr))}',
    'a{transition:color .2s,background-color .2s,border-color .2s,opacity .2s}',
    ...pageTurnRules,
    // A new page would come in with the old colors of its links, still fading.
    'html:active-view-transition a{transition:none}',
    '@media (prefers-reduced-motion: reduce){*{animation-duration:1ms!important;transition-duration:1ms!important}}',
  ].join('')
}
