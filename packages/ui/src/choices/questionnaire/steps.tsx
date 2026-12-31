// Numbers the steps from the element tree, so the progress knows the total
// before anything is drawn.
import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from 'react'

export const SharedStepIndex = createContext<number | null>(null)

interface NumberedPass {
  nextIndex: number
  numbered: ReactNode
}

type ElementWithChildren = ReactElement<{ children?: ReactNode }>

export function countSteps(children: ReactNode, stepType: unknown) {
  const { nextIndex, numbered } = numberNodes(children, 0, stepType)

  return { stepCount: nextIndex, numberedChildren: numbered }
}

function numberNodes(
  nodes: ReactNode,
  startIndex: number,
  stepType: unknown,
): NumberedPass {
  const numberedList: ReactNode[] = []
  let nextIndex = startIndex

  for (const child of Children.toArray(nodes)) {
    const pass = numberNode(child, nextIndex, stepType)

    numberedList.push(pass.numbered)
    nextIndex = pass.nextIndex
  }

  return { nextIndex, numbered: readOnlyChildOrList(numberedList) }
}

function numberNode(
  node: ReactNode,
  nextIndex: number,
  stepType: unknown,
): NumberedPass {
  if (isElement(node) == false) {
    return { nextIndex, numbered: node }
  }

  if (node.type == stepType) {
    return {
      nextIndex: nextIndex + 1,
      numbered: (
        <SharedStepIndex key={nextIndex} value={nextIndex}>
          {node}
        </SharedStepIndex>
      ),
    }
  }

  const nested = node.props.children

  if (nested == null) {
    return { nextIndex, numbered: node }
  }

  const pass = numberNodes(nested, nextIndex, stepType)

  return {
    nextIndex: pass.nextIndex,
    numbered: cloneElement(node, {}, pass.numbered),
  }
}

function isElement(node: ReactNode): node is ElementWithChildren {
  return isValidElement(node)
}

function readOnlyChildOrList(numberedList: ReactNode[]): ReactNode {
  if (numberedList.length == 0) {
    return null
  }

  if (numberedList.length == 1) {
    return numberedList[0]
  }

  return numberedList
}
