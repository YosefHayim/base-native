import type { ComponentType } from 'react'

import { useDesign } from '../design/design-provider'
import type { DrawnIconProps } from './icon-shapes'
import { ArrowDownIcon } from './single/arrow-down-glyph'
import { ArrowUpIcon } from './single/arrow-up-glyph'
import { ChevronDownIcon } from './single/chevron-down-glyph'
import { ChevronLeftIcon } from './single/chevron-left-glyph'
import { ChevronRightIcon } from './single/chevron-right-glyph'
import { ChevronUpIcon } from './single/chevron-up-glyph'
import { CloseIcon } from './single/close-glyph'
import { DotIcon } from './single/dot-glyph'
import { EllipsisIcon } from './single/ellipsis-glyph'
import { GripIcon } from './single/grip-glyph'
import { InfoIcon } from './single/info-glyph'
import { MenuIcon } from './single/menu-glyph'
import { PlusIcon } from './single/plus-glyph'
import { SearchIcon } from './single/search-glyph'
import { WarningIcon } from './single/warning-glyph'

const MARK_SIZE = 16

interface MarkProps {
  color?: string
  size?: number
}

interface MarkShapeProps extends MarkProps {
  SignIcon: ComponentType<DrawnIconProps>
}

function Mark({ color, SignIcon, size = MARK_SIZE }: MarkShapeProps) {
  const design = useDesign()

  return (
    <SignIcon color={color ?? design.foreground} height={size} width={size} />
  )
}

export function SearchMark(props: MarkProps) {
  return <Mark {...props} SignIcon={SearchIcon} />
}

export function ChevronDownMark(props: MarkProps) {
  return <Mark {...props} SignIcon={ChevronDownIcon} />
}

export function ChevronUpMark(props: MarkProps) {
  return <Mark {...props} SignIcon={ChevronUpIcon} />
}

export function ChevronLeftMark(props: MarkProps) {
  return <Mark {...props} SignIcon={ChevronLeftIcon} />
}

export function ChevronRightMark(props: MarkProps) {
  return <Mark {...props} SignIcon={ChevronRightIcon} />
}

export function CloseMark(props: MarkProps) {
  return <Mark {...props} SignIcon={CloseIcon} />
}

export function EllipsisMark(props: MarkProps) {
  return <Mark {...props} SignIcon={EllipsisIcon} />
}

export function MenuMark(props: MarkProps) {
  return <Mark {...props} SignIcon={MenuIcon} />
}

export function GripMark(props: MarkProps) {
  return <Mark {...props} SignIcon={GripIcon} />
}

export function ArrowUpMark(props: MarkProps) {
  return <Mark {...props} SignIcon={ArrowUpIcon} />
}

export function ArrowDownMark(props: MarkProps) {
  return <Mark {...props} SignIcon={ArrowDownIcon} />
}

export function DotMark(props: MarkProps) {
  return <Mark {...props} SignIcon={DotIcon} />
}

export function PlusMark(props: MarkProps) {
  return <Mark {...props} SignIcon={PlusIcon} />
}

export function InfoMark(props: MarkProps) {
  return <Mark {...props} SignIcon={InfoIcon} />
}

export function WarningMark(props: MarkProps) {
  return <Mark {...props} SignIcon={WarningIcon} />
}
