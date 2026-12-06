import { useEffect, useState } from 'react'
import type { Product } from '../features/storefront/catalogTypes'
import { apiRequest } from './api'
import { toastInfo } from './toast'

export type ProductPagination = {
  page: number
  perPage: number
  total: number
  totalPages: number
}

export type PaginatedProductCatalog = {
  products: Product[]
  pagination: ProductPagination
}

const emptyPagination: ProductPagination = {
  page: 1,
  perPage: 12,
  total: 0,
  totalPages: 0,
}

export function useProductCatalog() {
  const [products, setProducts] = useState<Product[]>([])

  useEffect(() => {
    let active = true

    apiRequest<{ products: Product[] }>('/products')
      .then(({ products: catalog }) => {
        if (active) setProducts(catalog)
      })
      .catch((error: unknown) => {
        if (!active) return
        toastInfo(
          'Catalog could not be refreshed',
          error instanceof Error ? error.message : 'Please try again.',
        )
      })

    return () => {
      active = false
    }
  }, [])

  return products
}

export function usePaginatedProductCatalog({
  page,
  perPage,
  category,
  collection,
  query,
  sort,
  productIds,
}: {
  page: number
  perPage: number
  category: string
  collection: string
  query: string
  sort: string
  productIds?: number[]
}) {
  const [catalog, setCatalog] = useState<PaginatedProductCatalog>({
    products: [],
    pagination: emptyPagination,
  })
  const productIdsKey = productIds?.join(',') ?? ''

  useEffect(() => {
    let active = true
    const params = new URLSearchParams({
      page: String(page),
      per_page: String(perPage),
      collection,
      sort,
    })
    if (category) params.set('category', category)
    if (query.trim()) params.set('q', query.trim())
    if (productIds !== undefined) params.set('ids', productIdsKey)

    if (collection === 'wishlist' && !productIdsKey) {
      setCatalog({ products: [], pagination: { ...emptyPagination, page } })
      return () => {
        active = false
      }
    }

    apiRequest<PaginatedProductCatalog>(`/products?${params.toString()}`)
      .then((result) => {
        if (active) setCatalog(result)
      })
      .catch((error: unknown) => {
        if (!active) return
        setCatalog({ products: [], pagination: { ...emptyPagination, page } })
        toastInfo(
          'Catalog could not be refreshed',
          error instanceof Error ? error.message : 'Please try again.',
        )
      })

    return () => {
      active = false
    }
  }, [category, collection, page, perPage, productIds, productIdsKey, query, sort])

  return catalog
}

export function useProductCatalogByIds(productIds: number[]) {
  const [products, setProducts] = useState<Product[]>([])
  const productIdsKey = [...new Set(productIds)].sort((a, b) => a - b).join(',')

  useEffect(() => {
    let active = true
    if (!productIdsKey) {
      setProducts([])
      return () => {
        active = false
      }
    }

    apiRequest<{ products: Product[] }>(
      `/products?ids=${encodeURIComponent(productIdsKey)}`,
    )
      .then(({ products: foundProducts }) => {
        if (active) setProducts(foundProducts)
      })
      .catch((error: unknown) => {
        if (active) {
          toastInfo(
            'Saved products could not be loaded',
            error instanceof Error ? error.message : 'Please try again.',
          )
        }
      })

    return () => {
      active = false
    }
  }, [productIdsKey])

  return products
}
