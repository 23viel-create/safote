/** Which build is running. */
export const buildInfo = {
  /** Short commit hash; `+` after it means that files were changed since. */
  version: __APP_VERSION__,
  builtAtIso: __BUILD_TIME__,
} as const
