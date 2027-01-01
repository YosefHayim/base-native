import { Facts } from './facts'
import { SectionBar, type SectionBarProps } from './section-bar'

export interface PageBarProps
  extends Pick<SectionBarProps, 'title' | 'sections'> {
  installCommand: string
}

// The links to the sections, and what the component needs.
export function PageBar({ title, sections, installCommand }: PageBarProps) {
  return (
    <SectionBar sections={sections} title={title}>
      <Facts installCommand={installCommand} place="bar" />
    </SectionBar>
  )
}
