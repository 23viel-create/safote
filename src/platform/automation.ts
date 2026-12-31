/** A browser driven by a test. Waits that only keep a person from rushing are left out there. */
export const isAutomatedBrowser = (): boolean => globalThis.navigator?.webdriver === true
