import { sileo } from 'sileo'

let pendingToast: ReturnType<typeof setTimeout> | undefined
let activeToastUntil = 0

const phoneToastDuration = 3200
const desktopToastDuration = 5200
const replacementDelay = 700

function replaceIslandToast(
  type: 'success' | 'info',
  title: string,
  description?: string,
) {
  if (pendingToast) clearTimeout(pendingToast)
  const delay = Date.now() < activeToastUntil ? replacementDelay : 0
  const isPhone =
    typeof window !== 'undefined' &&
    window.matchMedia(
      '(max-width: 700px), (max-width: 960px) and (pointer: coarse) and (hover: none)',
    ).matches
  const duration = isPhone ? phoneToastDuration : desktopToastDuration
  sileo.clear()
  pendingToast = setTimeout(() => {
    pendingToast = undefined
    activeToastUntil = Date.now() + duration
    sileo[type]({
      title,
      description,
      position: isPhone ? 'top-center' : 'top-right',
      duration,
      fill: isPhone ? '#101316' : '#ffffff',
      roundness: isPhone ? 24 : 14,
      autopilot: isPhone
        ? undefined
        : { expand: 0, collapse: desktopToastDuration - 300 },
    })
  }, delay)
}

export function toastSuccess(title: string, description?: string) {
  return replaceIslandToast('success', title, description)
}

export function toastInfo(title: string, description?: string) {
  return replaceIslandToast('info', title, description)
}
