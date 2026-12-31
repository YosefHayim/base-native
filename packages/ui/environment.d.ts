// The settings that the npx command reads from its surroundings.
declare namespace NodeJS {
  interface ProcessEnv {
    npm_config_user_agent?: string
  }
}
