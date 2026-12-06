export type StoreCollection =
  | 'all'
  | 'new'
  | 'deals'
  | 'bestsellers'
  | 'trending'
  | 'gifts'
  | 'wishlist'

export type Product = {
  id: number
  name: string
  category: string
  price: number
  oldPrice: number
  rating: number
  reviews: number
  discount: string
  image: string
  description: string
  stock: number
  collections: Exclude<StoreCollection, 'all' | 'wishlist'>[]
}

export type StoreCategory = {
  name: string
  image: string
}

export const collectionTitles: Record<StoreCollection, string> = {
  all: 'Best Sellers',
  new: 'New In',
  deals: 'Special Offers',
  bestsellers: 'Best Sellers',
  trending: 'Trending Now',
  gifts: 'Gift Ideas',
  wishlist: 'My Wishlist',
}
