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

export const products: Product[] = [
  {
    id: 1,
    name: 'Premium Wireless Headphones',
    category: 'Electronics',
    price: 89.99,
    oldPrice: 120,
    rating: 4.8,
    reviews: 124,
    discount: '25% OFF',
    image:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
    description:
      'Rich, balanced sound, comfortable over-ear cushions, and a long-lasting battery for work or travel.',
    stock: 18,
    collections: ['bestsellers', 'trending', 'deals', 'gifts'],
  },
  {
    id: 2,
    name: 'Classic Everyday Watch',
    category: 'Accessories',
    price: 64.99,
    oldPrice: 85,
    rating: 4.7,
    reviews: 89,
    discount: '24% OFF',
    image:
      'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=900&q=80',
    description:
      'A timeless stainless-steel watch with a clean dial, dependable movement, and an adjustable band.',
    stock: 12,
    collections: ['bestsellers', 'gifts', 'deals'],
  },
  {
    id: 3,
    name: 'Essential Casual T-Shirt',
    category: 'Fashion',
    price: 24.99,
    oldPrice: 35,
    rating: 4.9,
    reviews: 210,
    discount: '29% OFF',
    image:
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80',
    description:
      'A soft everyday cotton tee with a relaxed fit, made to layer easily and wear on repeat.',
    stock: 32,
    collections: ['new', 'bestsellers', 'deals'],
  },
  {
    id: 4,
    name: 'Modern Smart Device',
    category: 'Electronics',
    price: 149.99,
    oldPrice: 190,
    rating: 4.6,
    reviews: 76,
    discount: '21% OFF',
    image:
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80',
    description:
      'A sleek, fast smartphone with a vivid display, all-day battery, and plenty of room for your essentials.',
    stock: 9,
    collections: ['new', 'trending', 'deals'],
  },
  {
    id: 5,
    name: 'Studio Bluetooth Speaker',
    category: 'Electronics',
    price: 54.99,
    oldPrice: 69.99,
    rating: 4.7,
    reviews: 63,
    discount: '21% OFF',
    image:
      'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=80',
    description:
      'Bring clear, room-filling sound anywhere with a compact speaker and simple wireless pairing.',
    stock: 21,
    collections: ['new', 'trending', 'gifts'],
  },
  {
    id: 6,
    name: 'Minimal Crossbody Bag',
    category: 'Accessories',
    price: 42,
    oldPrice: 56,
    rating: 4.8,
    reviews: 48,
    discount: '25% OFF',
    image:
      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80',
    description:
      'A lightweight crossbody with thoughtful pockets and an adjustable strap for hands-free days.',
    stock: 14,
    collections: ['new', 'gifts'],
  },
  {
    id: 7,
    name: 'Soft Knit Throw Blanket',
    category: 'Home & Living',
    price: 39.99,
    oldPrice: 52,
    rating: 4.9,
    reviews: 102,
    discount: '23% OFF',
    image:
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80',
    description:
      'A cozy textured throw that adds an easy layer of warmth and color to a sofa or reading nook.',
    stock: 16,
    collections: ['bestsellers', 'gifts'],
  },
  {
    id: 8,
    name: 'Wireless Gaming Controller',
    category: 'Gaming',
    price: 59.99,
    oldPrice: 74.99,
    rating: 4.6,
    reviews: 57,
    discount: '20% OFF',
    image:
      'https://images.unsplash.com/photo-1605901309584-818e25960a8f?auto=format&fit=crop&w=900&q=80',
    description:
      'Responsive controls, a comfortable grip, and wireless freedom for your next game night.',
    stock: 11,
    collections: ['new', 'trending', 'gifts'],
  },
]

export type StoreCategory = {
  name: string
  image: string
}

export const categories: StoreCategory[] = [
  {
    name: 'Fashion',
    image:
      'https://images.unsplash.com/photo-1489987707025-afc232f7bdaf?auto=format&fit=crop&w=700&q=80',
  },
  {
    name: 'Electronics',
    image:
      'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=700&q=80',
  },
  {
    name: 'Accessories',
    image:
      'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=700&q=80',
  },
  {
    name: 'Home & Living',
    image:
      'https://images.unsplash.com/photo-1484101403633-562f891dc89a?auto=format&fit=crop&w=700&q=80',
  },
  {
    name: 'Gaming',
    image:
      'https://images.unsplash.com/photo-1593305841991-05c297ba4575?auto=format&fit=crop&w=700&q=80',
  },
]

export const collectionTitles: Record<StoreCollection, string> = {
  all: 'Best Sellers',
  new: 'New In',
  deals: 'Special Offers',
  bestsellers: 'Best Sellers',
  trending: 'Trending Now',
  gifts: 'Gift Ideas',
  wishlist: 'My Wishlist',
}
