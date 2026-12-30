import { clipFile } from '../../clipFile'
import manifest from './audioManifest.json'

/** @param path Asset path without extension, relative to the pair's audio folder. */
export const audioUrl = (path: string) => `/audio/he-en/${clipFile(path)}.${manifest.extension}`
