import ts from 'typescript'

export const appFolder = ts.sys.getCurrentDirectory()

// Checks code samples as if they were files of this app. The key is the file
// name of a sample.
export function listTypeProblems(samples: ReadonlyMap<string, string>) {
  const configPath = `${appFolder}/tsconfig.json`
  const config = ts.getParsedCommandLineOfConfigFile(
    configPath,
    { noEmit: true },
    { ...ts.sys, onUnRecoverableConfigFileDiagnostic() {} },
  )

  const options = config?.options ?? {}
  const host = ts.createCompilerHost(options)
  const readFromDisk = host.readFile
  const isOnDisk = host.fileExists
  const readSourceFromDisk = host.getSourceFile

  host.fileExists = function isKnownFile(fileName) {
    return samples.has(fileName) || isOnDisk(fileName)
  }

  host.readFile = function readKnownFile(fileName) {
    return samples.get(fileName) ?? readFromDisk(fileName)
  }

  host.getSourceFile = function readSource(fileName, languageVersion) {
    const sample = samples.get(fileName)

    if (sample == null) {
      return readSourceFromDisk(fileName, languageVersion)
    }

    return ts.createSourceFile(fileName, sample, languageVersion, true)
  }

  const program = ts.createProgram([...samples.keys()], options, host)
  const problems: string[] = []

  for (const fileName of samples.keys()) {
    const sourceFile = program.getSourceFile(fileName)

    const foundProblems = [
      ...program.getSyntacticDiagnostics(sourceFile),
      ...program.getSemanticDiagnostics(sourceFile),
    ]

    for (const problem of foundProblems) {
      const words = ts.flattenDiagnosticMessageText(problem.messageText, ' ')

      problems.push(`${fileName}: ${words}`)
    }
  }

  return problems
}
