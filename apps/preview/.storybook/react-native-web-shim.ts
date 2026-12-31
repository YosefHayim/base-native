export * from 'react-native-web'

function readMissingNativeModule() {
  return null
}

export const TurboModuleRegistry = {
  get: readMissingNativeModule,
  getEnforcing: readMissingNativeModule,
}
