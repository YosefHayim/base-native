import { isValidElement } from 'react'

import { Button } from '../src/buttons/button/button'

interface DrawnProps {
  children?: unknown
  label?: string
  onPress?: () => void
}

// Tests have no renderer, so this walks a section and presses the button by its words.
export function pressButton(node: unknown, label: string) {
  if (Array.isArray(node)) {
    for (const child of node) {
      pressButton(child, label)
    }

    return
  }

  if (isValidElement<DrawnProps>(node) == false) {
    return
  }

  if (node.type == Button) {
    if (node.props.label == label) {
      node.props.onPress?.()
    }

    return
  }

  if (node.props.children != null) {
    pressButton(node.props.children, label)
    return
  }

  if (typeof node.type == 'function') {
    const draw = node.type as (props: DrawnProps) => unknown
    const drawn = draw(node.props)

    pressButton(drawn, label)
  }
}
