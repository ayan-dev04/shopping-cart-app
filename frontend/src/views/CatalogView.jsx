import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts, setSearch, setCategory, setPage } from '../store/slices/productSlice';
import ProductCard from '../components/ProductCard';

const CATEGORIES = [
  { id: '', name: 'All Products' },
  { id: 'electronics', name: 'Electronics' },
  { id: 'jewelery', name: 'Jewelery' },
  { id: "men's clothing", name: "Men's Clothing" },
  { id: "women's clothing", name: "Women's Clothing" },
];

export default function CatalogView() {
  const dispatch = useDispatch();
  const { items, loading, error, total, limit, offset, category, search } = useSelector(
    (state) => state.products
  );
  const wishlistItems = useSelector((state) => state.wishlist.items);
  const showOnlyWishlist = useSelector((state) => state.wishlist.showOnlyWishlist);

  useEffect(() => {
    dispatch(fetchProducts({ search, category, limit, offset }));
  }, [dispatch, search, category, offset, limit]);

  const handleSearchChange = (e) => {
    dispatch(setSearch(e.target.value));
  };

  const handleCategorySelect = (catId) => {
    dispatch(setCategory(catId));
  };

  const totalPages = Math.ceil(total / limit);
  const currentPage = Math.floor(offset / limit);

  const handlePageChange = (page) => {
    dispatch(setPage(page));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const displayedItems = showOnlyWishlist ? wishlistItems : items;

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 space-y-8">
      {/* Title & Search bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-100 pb-8">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
            {showOnlyWishlist ? 'Favorite Products' : 'Curated Collection'}
          </h1>
          <p className="mt-2 text-xs font-medium text-slate-400">
            {showOnlyWishlist ? 'Your personal hand-picked favorites.' : 'Premium lifestyle products engineered for modern retail standards.'}
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full md:w-80">
          <input
            type="text"
            placeholder="Search catalog..."
            value={search}
            onChange={handleSearchChange}
            className="w-full px-4 py-2.5 pl-10 text-xs bg-slate-50 border border-slate-150 rounded-2xl focus:outline-none focus:border-black focus:ring-1 focus:ring-black text-slate-800 placeholder-slate-400"
          />
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.8}
            stroke="currentColor"
            className="absolute left-3.5 top-3 w-4 h-4 text-slate-400"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="m21-21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.637 10.637Z" />
          </svg>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2 border-b border-slate-50 pb-4">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => handleCategorySelect(cat.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
              category === cat.id
                ? 'bg-black text-white shadow-sm border border-black'
                : 'bg-slate-50 border border-slate-150 text-slate-500 hover:text-black hover:bg-slate-100'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Loader */}
      {loading && (
        <div className="flex justify-center items-center py-24">
          <div className="relative w-12 h-12">
            <div className="absolute inset-0 border-4 border-slate-100 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-black border-t-transparent rounded-full animate-spin"></div>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="bg-rose-50 border border-rose-100 text-rose-600 p-4 rounded-2xl text-xs text-center max-w-md mx-auto">
          Failed to load catalog: {error}
        </div>
      )}

      {/* Catalog items */}
      {!loading && !error && (
        <>
          {displayedItems.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-slate-400 text-sm">No products found matching filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {displayedItems.map((prod) => (
                <ProductCard key={prod.id} product={prod} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && !showOnlyWishlist && (
            <div className="flex items-center justify-center gap-2 pt-10 border-t border-slate-100 mt-12">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 0}
                className="px-3.5 py-2 rounded-xl bg-white border border-slate-150 text-xs text-slate-500 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 hover:text-black transition cursor-pointer"
              >
                Previous
              </button>
              
              {Array.from({ length: totalPages }).map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => handlePageChange(idx)}
                  className={`w-9 h-9 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    currentPage === idx
                      ? 'bg-black text-white'
                      : 'bg-white border border-slate-150 text-slate-500 hover:text-black hover:bg-slate-50'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}

              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages - 1}
                className="px-3.5 py-2 rounded-xl bg-white border border-slate-150 text-xs text-slate-500 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 hover:text-black transition cursor-pointer"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
