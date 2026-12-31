// The lines of a code block tell it their text, so its copy button knows it.
import {
  Children,
  createContext,
  Fragment,
  isValidElement,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'

interface CodeOfBlock {
  code: string
  rememberCode: (code: string) => void
}

const SharedCode = createContext<CodeOfBlock>({
  code: '',
  rememberCode() {},
})

export function CodeToCopy({ children }: { children: ReactNode }) {
  const [code, rememberCode] = useState('')
  const sharedCode = useMemo(
    function shareCode() {
      return { code, rememberCode }
    },
    [code],
  )

  return <SharedCode value={sharedCode}>{children}</SharedCode>
}

export function useCodeToCopy(): string {
  return useContext(SharedCode).code
}

// The copy button stands beside the lines, so it can't read them itself.
export function useRememberedCode(lines: ReactNode) {
  const { rememberCode } = useContext(SharedCode)
  const code = readCodeText(lines)

  useEffect(
    function rememberCodeForCopyButton() {
      rememberCode(code)
    },
    [code, rememberCode],
  )
}

// Each child is a line of its own. A single text has its lines in it already.
export function readCodeText(lines: ReactNode): string {
  const lineTexts = Children.toArray(lines).map(function readLine(line) {
    if (isValidElement<WithChildren>(line) && line.type == Fragment) {
      return readCodeText(line.props.children)
    }

    return readWords(line)
  })

  return lineTexts.join('\n')
}

interface WithChildren {
  children?: ReactNode
}

// The words of one line, also when some of them have a color of their own.
function readWords(line: ReactNode): string {
  if (typeof line == 'string' || typeof line == 'number') {
    return String(line)
  }

  if (isValidElement<WithChildren>(line)) {
    const pieces = Children.toArray(line.props.children)

    return pieces.map(readWords).join('')
  }

  return ''
}
