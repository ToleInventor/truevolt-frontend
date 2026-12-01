import type { ImgHTMLAttributes, SyntheticEvent } from 'react'
import fallbackImage from '../../assets/hero.png'

type StoreImageProps = ImgHTMLAttributes<HTMLImageElement>

export function StoreImage({ onError, ...props }: StoreImageProps) {
  const handleError = (event: SyntheticEvent<HTMLImageElement>) => {
    onError?.(event)

    if (event.currentTarget.dataset.fallbackApplied) return
    event.currentTarget.dataset.fallbackApplied = 'true'
    event.currentTarget.src = fallbackImage
  }

  return <img {...props} onError={handleError} />
}
