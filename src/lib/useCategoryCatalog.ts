import { useEffect, useState } from 'react'
import type { StoreCategory } from '../features/storefront/catalogTypes'
import { apiRequest } from './api'
import { toastInfo } from './toast'

export function useCategoryCatalog() {
  const [categories, setCategories] = useState<StoreCategory[]>([])

  useEffect(() => {
    let active = true
    apiRequest<{ categories: StoreCategory[] }>('/categories')
      .then(({ categories: catalog }) => {
        if (active) setCategories(catalog)
      })
      .catch((error: unknown) => {
        if (active) {
          toastInfo(
            'Categories could not be loaded',
            error instanceof Error ? error.message : 'Please try again.',
          )
        }
      })

    return () => {
      active = false
    }
  }, [])

  return categories
}
