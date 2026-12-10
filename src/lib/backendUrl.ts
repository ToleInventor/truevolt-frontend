const isLocalHost = (hostname: string): boolean => {
  return (
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname.startsWith('192.168.') ||
    hostname.startsWith('10.') ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(hostname)
  )
}

const defaultBackendOrigin =
  typeof window === 'undefined'
    ? 'https://truevolt.onrender.com'
    : isLocalHost(window.location.hostname)
      ? `http://${window.location.hostname}:5000`
      : 'https://truevolt.onrender.com'

export const BACKEND_ORIGIN =
  import.meta.env.VITE_API_BASE_URL?.trim().replace(/\/$/, '') ||
  defaultBackendOrigin

export function backendUrl(path: string): string {
  return new URL(path, BACKEND_ORIGIN).toString()
}
