import {
  IoAddOutline,
  IoHeart,
  IoHeartOutline,
  IoStar,
} from 'react-icons/io5'
import type { Product } from './catalogTypes'
import { StoreImage } from './StoreImage'

type ProductCardProps = {
  product: Product
  isWishlisted: boolean
  onAddToCart: (product: Product) => void
  onToggleWishlist: (product: Product) => void
  onOpenProduct: (product: Product) => void
}

export function ProductCard({
  product,
  isWishlisted,
  onAddToCart,
  onToggleWishlist,
  onOpenProduct,
}: ProductCardProps) {
  return (
    <article className="productCard">
      <div className="productImage">
        <button
          type="button"
          className="productImageButton"
          onClick={() => onOpenProduct(product)}
          aria-label={`View ${product.name}`}
        >
          <StoreImage src={product.image} alt={product.name} loading="lazy" />
        </button>
        <span className="discountTag">{product.discount}</span>
        <button
          className={`productWishlist ${isWishlisted ? 'isWishlisted' : ''}`}
          type="button"
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          aria-pressed={isWishlisted}
          onClick={() => onToggleWishlist(product)}
        >
          {isWishlisted ? <IoHeart /> : <IoHeartOutline />}
        </button>
      </div>
      <div className="productDetails">
        <span className="productCategory">{product.category}</span>
        <button
          type="button"
          className="productNameButton"
          onClick={() => onOpenProduct(product)}
        >
          {product.name}
        </button>
        <div className="productRating">
          <IoStar />
          <strong>{product.rating}</strong>
          <span>({product.reviews} reviews)</span>
        </div>
        <div className="productBottom">
          <div className="productPrice">
            <strong>${product.price.toFixed(2)}</strong>
            <del>${product.oldPrice.toFixed(2)}</del>
          </div>
          <button
            className="addCartButton"
            type="button"
            aria-label={`Add ${product.name} to cart`}
            onClick={() => onAddToCart(product)}
          >
            <IoAddOutline />
          </button>
        </div>
      </div>
    </article>
  )
}
