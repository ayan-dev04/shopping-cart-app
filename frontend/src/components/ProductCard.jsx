import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { addToCartDb, addToCartLocal } from '../store/slices/cartSlice';
import { toggleWishlist } from '../store/slices/wishlistSlice';

export default function ProductCard({ product }) {
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const { items } = useSelector((state) => state.cart);
  const wishlistItems = useSelector((state) => state.wishlist.items);

  const cartItem = items.find((item) => item.product_id === product.id);
  const currentQuantityInCart = cartItem ? cartItem.quantity : 0;
  const isOutOfStock = product.stock_quantity <= currentQuantityInCart;
  const isWishlisted = wishlistItems.some((item) => item.id === product.id);

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    if (isAuthenticated) {
      dispatch(addToCartDb({ product, quantity: 1 }));
    } else {
      dispatch(addToCartLocal({ product, quantity: 1 }));
    }
  };

  const handleWishlistToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(toggleWishlist(product));
  };

  return (
    <Link 
      to={`/product/${product.id}`}
      className="group relative bg-[#fcfcfc] border border-slate-100 hover:border-slate-200 rounded-2xl p-4 flex flex-col justify-between overflow-hidden shadow-sm hover:shadow-md transition-all duration-400"
    >
      {/* Wishlist Heart Icon */}
      <button 
        onClick={handleWishlistToggle}
        className="absolute top-4 right-4 p-1.5 rounded-full bg-white/90 border border-slate-150 shadow-sm hover:bg-slate-50 transition cursor-pointer z-10"
        aria-label="Toggle Wishlist"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill={isWishlisted ? '#f43f5e' : 'none'}
          viewBox="0 0 24 24"
          strokeWidth={1.8}
          stroke={isWishlisted ? '#f43f5e' : 'currentColor'}
          className="w-4 h-4"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"
          />
        </svg>
      </button>

      <span className="self-start text-[9px] uppercase font-extrabold tracking-widest text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full mb-3 pr-10">
        {product.category}
      </span>

      <div className="h-44 w-full bg-[#f6f6f6] rounded-xl flex items-center justify-center p-4 mb-4 overflow-hidden border border-slate-100">
        <img
          src={product.image_url}
          alt={product.name}
          className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
        />
      </div>

      <div className="flex-grow flex flex-col justify-between">
        <div>
          <h3 className="font-bold text-slate-900 group-hover:text-violet-600 line-clamp-1 transition-colors duration-300 text-sm">
            {product.name}
          </h3>
          <p className="text-slate-500 text-xs mt-1.5 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
          <div>
            <span className="text-[9px] text-slate-400 uppercase tracking-wider block">Price</span>
            <span className="text-sm font-black text-slate-900">
              ${parseFloat(product.price).toFixed(2)}
            </span>
          </div>

          <div className="text-right">
            <span className="text-[9px] text-slate-400 uppercase tracking-wider block">Stock</span>
            <span className={`text-[11px] font-bold ${product.stock_quantity > 10 ? 'text-emerald-600' : 'text-amber-600'}`}>
              {product.stock_quantity} units
            </span>
          </div>
        </div>

        <button
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className={`mt-4 w-full py-2.5 px-4 rounded-xl text-xs font-bold tracking-wider uppercase transition-all duration-350 cursor-pointer ${
            isOutOfStock
              ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
              : 'bg-black text-white hover:bg-slate-800 shadow-sm'
          }`}
        >
          {isOutOfStock ? 'Out of Stock' : 'Add To Cart'}
        </button>
      </div>
    </Link>
  );
}
