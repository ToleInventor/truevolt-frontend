import type { ImgHTMLAttributes, SyntheticEvent } from 'react'
import fallbackImage from '../../assets/hero.png'
import { backendUrl } from '../../lib/backendUrl'

type StoreImageProps = ImgHTMLAttributes<HTMLImageElement>

export function StoreImage({ onError, ...props }: StoreImageProps) {
  const src =
    typeof props.src === 'string' && props.src.startsWith('/media/')
      ? backendUrl(props.src)
      : props.src

  const handleError = (event: SyntheticEvent<HTMLImageElement>) => {
    onError?.(event)

    if (event.currentTarget.dataset.fallbackApplied) return
    event.currentTarget.dataset.fallbackApplied = 'true'
    event.currentTarget.src = fallbackImage
  }

  return <img {...props} src={src} onError={handleError} />
}
