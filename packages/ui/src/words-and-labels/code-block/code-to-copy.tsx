// The lines of a code block tell it their text, so its copy button knows it.
import {
  Children,
  createContext,
  Fragment,
  isValidElement,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
} from 'react'

// One CodeBlockContent. Its code is null when its text can't be read.
interface CodePart {
  id: string
  code: string | null
}

interface CodeOfBlock {
  code: string | null
  rememberPart: (part: CodePart) => void
  forgetPart: (id: string) => void
}

const SharedCode = createContext<CodeOfBlock>({
  code: null,
  rememberPart() {},
  forgetPart() {},
})

export function CodeToCopy({ children }: { children: ReactNode }) {
  const [parts, setParts] = useState<readonly CodePart[]>([])

  const rememberPart = useCallback(function addOrReplacePart(part: CodePart) {
    setParts(function listParts(knownParts) {
      return placePart(knownParts, part)
    })
  }, [])

  const forgetPart = useCallback(function removePart(id: string) {
    setParts(function listParts(knownParts) {
      return knownParts.filter(function isAnotherPart(part) {
        return part.id != id
      })
    })
  }, [])

  const sharedCode = useMemo(
    function shareCode() {
      const code = joinLines(
        parts.map(function readCode(part) {
          return part.code
        }),
      )

      return { code, rememberPart, forgetPart }
    },
    [parts, rememberPart, forgetPart],
  )

  return <SharedCode value={sharedCode}>{children}</SharedCode>
}

// A changed part keeps its place, so the code is copied in the order it is read.
function placePart(knownParts: readonly CodePart[], newPart: CodePart) {
  const isKnown = knownParts.some(function isSamePart(part) {
    return part.id == newPart.id
  })

  if (isKnown == false) {
    return [...knownParts, newPart]
  }

  return knownParts.map(function replacePart(part) {
    if (part.id == newPart.id) {
      return newPart
    }

    return part
  })
}

export function useCodeToCopy(): string | null {
  return useContext(SharedCode).code
}

// The copy button stands beside the lines, so it can't read them itself.
export function useRememberedCode(lines: ReactNode) {
  const { rememberPart, forgetPart } = useContext(SharedCode)
  const id = useId()
  const code = readCodeText(lines)

  useEffect(
    function rememberCodeForCopyButton() {
      rememberPart({ id, code })
    },
    [id, code, rememberPart],
  )

  useEffect(
    function forgetCodeWithItsLines() {
      return function forgetThisCode() {
        forgetPart(id)
      }
    },
    [id, forgetPart],
  )
}

// Each child is a line of its own. A single text has its lines in it already.
export function readCodeText(lines: ReactNode): string | null {
  const lineTexts = Children.toArray(lines).map(function readLine(line) {
    if (isValidElement<WithChildren>(line) && line.type == Fragment) {
      return readCodeText(line.props.children)
    }

    return readWords(line)
  })

  return joinLines(lineTexts)
}

// Code with a line missing would be wrong, so one unreadable line means no code.
function joinLines(lineTexts: readonly (string | null)[]): string | null {
  if (lineTexts.length == 0 || lineTexts.includes(null)) {
    return null
  }

  return lineTexts.join('\n')
}

interface WithChildren {
  children?: ReactNode
}

// The words of one line, also when some of them have a color of their own.
// Null when the app's own component draws them, because only that knows its words.
function readWords(line: ReactNode): string | null {
  if (typeof line == 'string' || typeof line == 'number') {
    return String(line)
  }

  if (isValidElement<WithChildren>(line) && 'children' in line.props) {
    const pieces = Children.toArray(line.props.children).map(readWords)

    if (pieces.includes(null)) {
      return null
    }

    return pieces.join('')
  }

  return null
}
