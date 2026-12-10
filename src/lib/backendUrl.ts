export const BACKEND_ORIGIN =
  typeof window === 'undefined'
    ? 'https://truevolt.onrender.com'
    : window.location.origin

export function backendUrl(path: string): string {
  return new URL(path, BACKEND_ORIGIN).toString()
}
