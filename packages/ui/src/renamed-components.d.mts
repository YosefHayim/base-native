interface RenamedComponent {
  oldName: string
  newName: string
}

export const RENAMED_COMPONENTS: readonly RenamedComponent[]

export function readNewNames(names: readonly string[]): string[]
