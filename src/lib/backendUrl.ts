export const BACKEND_ORIGIN = 'https://truevolt.onrender.com'

export function backendUrl(path: string): string {
  return new URL(path, BACKEND_ORIGIN).toString()
}