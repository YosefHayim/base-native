// The settings that the scripts and tests read from their surroundings.
declare namespace NodeJS {
  interface ProcessEnv {
    CI?: string
    EXPO_TEMPLATE?: string
    NEW_APP?: string
    PATH?: string
    TOUCHMADE_PACKAGE?: string
  }
}
