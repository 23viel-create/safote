/** Names of devices on Windows, which no file or folder may have there, whatever its extension. */
const RESERVED = /^(con|prn|aux|nul|com[0-9]|lpt[0-9])$/i

/** Whether Windows can hold a file or folder of this name. */
export const isWindowsSafe = (name: string): boolean =>
  !/[<>:"|?*\\\u0000-\u001f]|[. ]$/.test(name) && !RESERVED.test(name.split('.')[0]!.trimEnd())

/**
 * The file of a clip, without its extension: the clip's id, except that `words/con` becomes
 * `words/word-con`. `clip_file` in `scripts/generate-seed-audio.py` must do the same.
 */
export const clipFile = (id: string): string =>
  id
    .split('/')
    .map((name) => (RESERVED.test(name.split('.')[0]!) ? `word-${name}` : name))
    .join('/')
