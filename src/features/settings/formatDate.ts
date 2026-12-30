/** Day, month and year as they are written in Hebrew: `30.12.2026`. */
export const formatDate = (date: Date): string =>
  `${date.getDate()}.${date.getMonth() + 1}.${date.getFullYear()}`
