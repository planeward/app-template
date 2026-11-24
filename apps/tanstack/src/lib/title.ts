export const APP_NAME = "Planeward Community App";

/** `<title>` for a page, e.g. "Setup · Planeward Community App". */
export function pageTitle(page: string): { title: string } {
  return { title: `${page} · ${APP_NAME}` };
}
