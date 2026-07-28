import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { logoutUser } from '../store/slices/authSlice';
import { setSearch, setCategory } from '../store/slices/productSlice';
import { setShowOnlyWishlist } from '../store/slices/wishlistSlice';

export default function Navbar({ onOpenCart }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { items } = useSelector((state) => state.cart);
  const wishlistItems = useSelector((state) => state.wishlist.items);
  const showOnlyWishlist = useSelector((state) => state.wishlist.showOnlyWishlist);

  const cartCount = items.reduce((acc, item) => acc + item.quantity, 0);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate('/auth');
  };

  const handleTabClick = (categoryVal, searchVal = '') => {
    dispatch(setShowOnlyWishlist(false)); // Turn off wishlist view when navigating categories
    dispatch(setCategory(categoryVal));
    dispatch(setSearch(searchVal));
    navigate('/');
  };

  const handleWishlistNav = () => {
    const nextVal = !showOnlyWishlist;
    dispatch(setShowOnlyWishlist(nextVal));
    if (nextVal) {
      dispatch(setCategory(''));
      dispatch(setSearch(''));
    }
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-100 px-6 py-4 flex items-center justify-between">
      {/* Left: Brand and Menu */}
      <div className="flex items-center gap-10">
        <Link to="/" onClick={() => handleTabClick('', '')} className="text-xl font-black tracking-tighter text-black flex items-center gap-0.5">
          ZEPHYR<span className="text-violet-600 font-extrabold">.</span>
        </Link>

        {/* Menu Links */}
        <nav className="hidden lg:flex items-center gap-6 text-xs font-bold text-slate-500">
          <button onClick={() => handleTabClick("women's clothing")} className="hover:text-black transition-colors cursor-pointer">Women</button>
          <button onClick={() => handleTabClick("men's clothing")} className="hover:text-black transition-colors cursor-pointer">Men</button>
          <button onClick={() => handleTabClick('', 'Classic')} className="hover:text-black transition-colors cursor-pointer">Kids</button>
          <button onClick={() => handleTabClick('', 'Runner')} className="hover:text-black transition-colors cursor-pointer">Sports</button>
          <button onClick={() => handleTabClick('', 'Nike')} className="hover:text-black transition-colors cursor-pointer">Brands</button>
          <button onClick={() => handleTabClick('', 'Pro')} className="hover:text-black transition-colors cursor-pointer">New</button>
          <button onClick={() => handleTabClick('', 'Pulse')} className="text-rose-500 hover:text-rose-600 transition-colors cursor-pointer">Sale</button>
        </nav>
      </div>

      {/* Right: Actions & User */}
      <div className="flex items-center gap-5">
        {/* Auth Info */}
        {isAuthenticated ? (
          <div className="flex items-center gap-3 text-xs">
            <span className="text-slate-500 hidden md:inline">
              Hi, <strong className="text-slate-800 font-semibold">{user?.email.split('@')[0]}</strong>
            </span>
            <button
              onClick={handleLogout}
              className="text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 border border-slate-200 rounded-full hover:border-black hover:bg-black hover:text-white transition-all cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <Link
            to="/auth"
            className="text-[11px] font-bold uppercase tracking-wider px-4 py-2 border border-slate-200 rounded-full hover:border-black hover:bg-black hover:text-white transition-all"
          >
            Sign In
          </Link>
        )}

        {/* Favorites Icon Button */}
        <button 
          onClick={handleWishlistNav}
          className={`p-2 transition-colors relative cursor-pointer ${showOnlyWishlist ? 'text-rose-500' : 'text-slate-600 hover:text-black'}`}
          aria-label="Favorites"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill={showOnlyWishlist || wishlistItems.length > 0 ? '#f43f5e' : 'none'}
            viewBox="0 0 24 24"
            strokeWidth={1.8}
            stroke={showOnlyWishlist || wishlistItems.length > 0 ? '#f43f5e' : 'currentColor'}
            className="w-5 h-5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"
            />
          </svg>
          {wishlistItems.length > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#f43f5e] text-[8px] font-black text-white ring-2 ring-white">
              {wishlistItems.length}
            </span>
          )}
        </button>

        {/* Cart Icon Button */}
        <button
          onClick={onOpenCart}
          className="relative p-2 text-slate-600 hover:text-black transition-colors cursor-pointer"
          aria-label="Open Cart"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.8}
            stroke="currentColor"
            className="w-5 h-5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"
            />
          </svg>
          {cartCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-black text-[9px] font-black text-white ring-2 ring-white">
              {cartCount}
            </span>
          )}
        </button>

        {/* Profile Avatar Link */}
        <Link 
          to="/auth" 
          className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center cursor-pointer hover:border-black transition"
          aria-label="Profile"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-5 h-5 text-slate-400"
          >
            <path
              fillRule="evenodd"
              d="M7.5 6a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM3.751 20.105a8.25 8.25 0 0 1 16.498 0 .75.75 0 0 1-.437.695A9.75 9.75 0 0 1 12 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 0 1-.437-.695Z"
              clipRule="evenodd"
            />
          </svg>
        </Link>
      </div>
    </header>
  );
}
