import { useDesign } from '../design/design-provider'
import { Icon, type IconName } from './icon'

const MARK_SIZE = 16

interface MarkProps {
  color?: string
  size?: number
}

interface MarkShapeProps extends MarkProps {
  name: IconName
}

function Mark({ color, name, size = MARK_SIZE }: MarkShapeProps) {
  const design = useDesign()

  return (
    <Icon
      color={color ?? design.foreground}
      height={size}
      name={name}
      width={size}
    />
  )
}

export function SearchMark(props: MarkProps) {
  return <Mark {...props} name="search" />
}

export function ChevronDownMark(props: MarkProps) {
  return <Mark {...props} name="chevron-down" />
}

export function ChevronUpMark(props: MarkProps) {
  return <Mark {...props} name="chevron-up" />
}

export function ChevronLeftMark(props: MarkProps) {
  return <Mark {...props} name="chevron-left" />
}

export function ChevronRightMark(props: MarkProps) {
  return <Mark {...props} name="chevron-right" />
}

export function CloseMark(props: MarkProps) {
  return <Mark {...props} name="close" />
}

export function EllipsisMark(props: MarkProps) {
  return <Mark {...props} name="ellipsis" />
}

export function MenuMark(props: MarkProps) {
  return <Mark {...props} name="menu" />
}

export function GripMark(props: MarkProps) {
  return <Mark {...props} name="grip" />
}

export function ArrowUpMark(props: MarkProps) {
  return <Mark {...props} name="arrow-up" />
}

export function ArrowDownMark(props: MarkProps) {
  return <Mark {...props} name="arrow-down" />
}

export function DotMark(props: MarkProps) {
  return <Mark {...props} name="dot" />
}

export function PlusMark(props: MarkProps) {
  return <Mark {...props} name="plus" />
}

export function InfoMark(props: MarkProps) {
  return <Mark {...props} name="info" />
}

export function WarningMark(props: MarkProps) {
  return <Mark {...props} name="warning" />
}
