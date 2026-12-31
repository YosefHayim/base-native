import { builtLiveParts } from '@/compare/built-live-parts'
import { compareSections } from '@/compare/late-sections'
import { liveParts } from '@/compare/live-parts'
import { Sections as CompareSections } from '@/compare/sections'
import { Facts } from '@/docs/component-page/facts'
import {
  pageBars,
  pageFacts,
  pageSections,
} from '@/docs/component-page/late-page-sections'
import { PageBar } from '@/docs/component-page/page-bar'
import { PageSections } from '@/docs/component-page/page-sections'
import { AssistantMarquee } from '@/front-page/assistant-marquee'
import { firstScreens, lateSections } from '@/front-page/late-sections'
import { Sections } from '@/front-page/sections'
import { SignInTry } from '@/front-page/sign-in-try'
import { DocsFooter } from './docs-footer'
import { docsFooters, websiteLists } from './late-shell-parts'
import { WebsiteList } from './website-list'

export const builtWakingParts = {
  list: WebsiteList,
  footer: DocsFooter,
  facts: Facts,
  bar: PageBar,
  sections: PageSections,
  assistants: AssistantMarquee,
  signIn: SignInTry,
  frontSections: Sections,
  compareSections: CompareSections,
}

// Only the build calls this, so every page is complete before its scripts.
export function addBuiltWakingParts() {
  websiteLists.addAll(builtWakingParts)
  docsFooters.addAll(builtWakingParts)
  pageFacts.addAll(builtWakingParts)
  pageBars.addAll(builtWakingParts)
  pageSections.addAll(builtWakingParts)
  lateSections.addAll(builtWakingParts)
  firstScreens.addAll(builtWakingParts)
  compareSections.addAll(builtWakingParts)
  liveParts.addAll(builtLiveParts)
}
