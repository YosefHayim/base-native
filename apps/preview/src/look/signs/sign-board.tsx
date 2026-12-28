import { useLocalSearchParams } from 'expo-router'

import { signRules } from '../list/list-rules'
import { SignDrawing } from '../list/sign'
import type { ListSign } from '../list/signs'
import { isSignListName, signLists } from './sign-lists'

const LARGE_SIZE = 64
const LIST_SIZE = 18

const boardRules = [
  '#sign-list{display:grid;grid-template-columns:repeat(2,1fr);height:100vh;overflow:auto;font:12px/16px system-ui}',
  '.sign-sheet{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));align-content:start;gap:4px;padding:16px;background:var(--docs-surface);color:var(--tm-mutedForeground)}',
  '.sign-sheet a{display:flex;flex-direction:column;align-items:center;gap:10px;padding:12px 4px;border-radius:12px;color:inherit;text-align:center;text-decoration:none}',
].join('')

// One list of signs at both sizes, light and dark. Only for drawing them:
// /look/signs?list=forms&names=hidden
export function SignBoard() {
  const { list, names } = useLocalSearchParams()

  if (isSignListName(list) == false) {
    return null
  }

  const signs = Object.entries(signLists[list])
  const isNameShown = names != 'hidden'

  return (
    <div id="sign-list">
      <style>{signRules.join('') + boardRules}</style>
      <SignSheet isNameShown={isNameShown} signs={signs} themeMode="light" />
      <SignSheet isNameShown={isNameShown} signs={signs} themeMode="dark" />
    </div>
  )
}

interface SignSheetProps {
  isNameShown: boolean
  signs: readonly [string, ListSign][]
  themeMode: 'light' | 'dark'
}

function SignSheet({ isNameShown, signs, themeMode }: SignSheetProps) {
  return (
    <div className="sign-sheet" data-theme-scope={themeMode}>
      {signs.map(function showSign([name, sign], place) {
        return (
          <a data-sign-name={name} href={`#${name}`} key={name}>
            <SignDrawing sign={sign} size={LARGE_SIZE} />
            <SignDrawing sign={sign} size={LIST_SIZE} />
            {isNameShown && <span>{name}</span>}
            {isNameShown == false && <span>{place + 1}</span>}
          </a>
        )
      })}
    </div>
  )
}
