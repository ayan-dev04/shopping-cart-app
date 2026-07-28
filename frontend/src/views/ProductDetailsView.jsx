import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import axiosClient from '../api/axiosClient';
import { addToCartDb, addToCartLocal } from '../store/slices/cartSlice';
import { toggleWishlist } from '../store/slices/wishlistSlice';

export default function ProductDetailsView() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const wishlistItems = useSelector((state) => state.wishlist.items);

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // User selections
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('Reviews');

  // Review form states
  const [reviewerName, setReviewerName] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewMessage, setReviewMessage] = useState('');

  // Similar products
  const [similarProducts, setSimilarProducts] = useState([]);

  // Fetch product data
  const fetchProductDetails = async () => {
    try {
      setLoading(true);
      const res = await axiosClient.get(`/api/products/${id}`);
      const data = res.data;
      setProduct(data);
      
      // Defaults
      if (data.colors && data.colors.length > 0) setSelectedColor(data.colors[0]);
      if (data.sizes && data.sizes.length > 0) setSelectedSize(data.sizes[0]);

      // Fetch similar products in same category
      const catalogRes = await axiosClient.get(`/api/products?category=${encodeURIComponent(data.category)}&limit=4`);
      // Filter out current product
      setSimilarProducts(catalogRes.data.products.filter(p => p.id !== data.id));
      setLoading(false);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Failed to load product details.');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductDetails();
    // Scroll to top on load
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [id]);

  const handleAddToCart = () => {
    if (!product) return;
    const productWithSelections = {
      ...product,
      selectedColor,
      selectedSize
    };
    if (isAuthenticated) {
      dispatch(addToCartDb({ product: productWithSelections, quantity }));
    } else {
      dispatch(addToCartLocal({ product: productWithSelections, quantity }));
    }
    alert(`Added ${quantity} ${product.name} (${selectedColor}, ${selectedSize}) to cart!`);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewerName || !comment) {
      alert('Please fill out your name and review comment.');
      return;
    }
    try {
      setSubmittingReview(true);
      await axiosClient.post(`/api/products/${id}/reviews`, {
        reviewer_name: reviewerName,
        rating,
        comment
      });
      setReviewerName('');
      setComment('');
      setRating(5);
      setReviewMessage('Review submitted successfully!');
      // Reload product details to show new review
      fetchProductDetails();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-24 flex justify-center items-center">
        <div className="relative w-12 h-12">
          <div className="absolute inset-0 border-4 border-slate-100 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-black border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-md mx-auto px-6 py-20 text-center">
        <div className="bg-rose-50 border border-rose-100 text-rose-600 p-6 rounded-3xl">
          <p className="font-bold text-sm">Error Loading Product</p>
          <p className="text-xs mt-2">{error || 'Product not found.'}</p>
          <Link to="/" className="inline-block mt-4 text-xs font-bold text-black underline">Return to Catalog</Link>
        </div>
      </div>
    );
  }

  // Calculate review metrics
  const reviews = product.reviews || [];
  const reviewCount = reviews.length;
  const averageRating = reviewCount > 0 
    ? parseFloat((reviews.reduce((acc, r) => acc + r.rating, 0) / reviewCount).toFixed(1))
    : 5.0;

  // Star distribution count
  const ratingDistribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  reviews.forEach(r => {
    if (ratingDistribution[r.rating] !== undefined) {
      ratingDistribution[r.rating]++;
    }
  });

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 space-y-12">
      {/* Breadcrumbs */}
      <div className="text-xs text-slate-400 flex items-center gap-1.5 font-medium">
        <Link to="/" className="hover:text-black">Catalog</Link>
        <span>&gt;</span>
        <span className="capitalize">{product.category}</span>
        <span>&gt;</span>
        <span className="text-slate-800 font-bold">{product.name}</span>
      </div>

      {/* Main product view block */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* Left Column: Image, Thumbnails, Tabs (Details, Reviews) */}
        <div className="lg:col-span-7 space-y-8">
          {/* Main Image Container */}
          <div className="w-full bg-[#f6f6f6] border border-slate-100 rounded-3xl flex items-center justify-center p-8 h-[450px]">
            <img 
              src={product.image_url} 
              alt={product.name} 
              className="max-h-full max-w-full object-contain hover:scale-105 transition-transform duration-500"
            />
          </div>

          {/* Image Thumbnails Mockup */}
          <div className="flex gap-4">
            <div className="w-20 h-20 bg-[#f6f6f6] border border-slate-200 rounded-2xl flex items-center justify-center p-2 cursor-pointer hover:border-black transition">
              <img src={product.image_url} alt="view 1" className="max-h-full max-w-full object-contain" />
            </div>
            <div className="w-20 h-20 bg-[#f6f6f6] border border-slate-100 rounded-2xl flex items-center justify-center p-2 opacity-60 hover:opacity-100 transition cursor-pointer">
              <img src={product.image_url} alt="view 2" className="max-h-full max-w-full object-contain rotate-90" />
            </div>
            <div className="w-20 h-20 bg-[#f6f6f6] border border-slate-100 rounded-2xl flex items-center justify-center p-2 opacity-60 hover:opacity-100 transition cursor-pointer">
              <img src={product.image_url} alt="view 3" className="max-h-full max-w-full object-contain scale-x-[-1]" />
            </div>
            <div className="w-20 h-20 bg-slate-50 border border-slate-100 rounded-2xl flex flex-col items-center justify-center text-slate-400 text-xs font-bold hover:bg-slate-100 transition cursor-pointer">
              <span>+4</span>
              <span>more</span>
            </div>
          </div>

          {/* Details / Reviews / Discussion Tabs */}
          <div className="border-t border-slate-100 pt-6">
            <div className="flex border-b border-slate-100 pb-3 gap-6 text-sm font-bold text-slate-400">
              <button 
                onClick={() => setActiveTab('Details')}
                className={`pb-3 relative cursor-pointer ${activeTab === 'Details' ? 'text-black font-extrabold border-b-2 border-black' : 'hover:text-black'}`}
              >
                Details
              </button>
              <button 
                onClick={() => setActiveTab('Reviews')}
                className={`pb-3 relative cursor-pointer flex items-center gap-1.5 ${activeTab === 'Reviews' ? 'text-black font-extrabold border-b-2 border-black' : 'hover:text-black'}`}
              >
                Reviews <span className="bg-slate-100 px-2 py-0.5 rounded-full text-[10px] font-black text-slate-600">{reviewCount}</span>
              </button>
              <button 
                onClick={() => setActiveTab('Discussion')}
                className={`pb-3 relative cursor-pointer ${activeTab === 'Discussion' ? 'text-black font-extrabold border-b-2 border-black' : 'hover:text-black'}`}
              >
                Discussion
              </button>
            </div>

            {/* Tab Contents */}
            <div className="py-6">
              {activeTab === 'Details' && (
                <div className="text-slate-600 text-xs leading-relaxed space-y-4">
                  <p>{product.description}</p>
                  <ul className="list-disc pl-5 space-y-1.5 mt-4">
                    <li>Dynamic performance engineering built for retail excellence.</li>
                    <li>Sourced ethically from licensed manufacturer lines.</li>
                    <li>Comfort cushioning supporting extensive everyday wear.</li>
                  </ul>
                </div>
              )}

              {activeTab === 'Discussion' && (
                <div className="text-slate-400 text-xs text-center py-6">
                  No open discussion questions. Ask a question about the {product.name} below.
                </div>
              )}

              {activeTab === 'Reviews' && (
                <div className="space-y-8">
                  {/* Rating Breakdown Section */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center bg-[#fcfcfc] border border-slate-100 rounded-3xl p-6">
                    
                    {/* Big Score */}
                    <div className="md:col-span-4 text-center md:border-r border-slate-100 pr-0 md:pr-6 space-y-1.5">
                      <span className="text-5xl font-black text-slate-900 block leading-none">{averageRating}</span>
                      <div className="flex justify-center text-amber-400 text-lg">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <span key={i}>{i < Math.round(averageRating) ? '★' : '☆'}</span>
                        ))}
                      </div>
                      <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">Based on {reviewCount} reviews</span>
                    </div>

                    {/* Progress Bars */}
                    <div className="md:col-span-8 space-y-2 text-xs text-slate-500 font-bold">
                      {[5, 4, 3, 2, 1].map(stars => {
                        const count = ratingDistribution[stars] || 0;
                        const percentage = reviewCount > 0 ? (count / reviewCount) * 100 : 0;
                        return (
                          <div key={stars} className="flex items-center gap-3">
                            <span className="w-3 text-right">{stars}</span>
                            <div className="flex-grow bg-slate-100 h-2.5 rounded-full overflow-hidden">
                              <div className="bg-amber-400 h-full" style={{ width: `${percentage}%` }}></div>
                            </div>
                            <span className="w-6 text-slate-400 text-right">{count}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Add Review Form */}
                  <div className="bg-white border border-slate-150 rounded-3xl p-6 space-y-4">
                    <h4 className="text-xs uppercase tracking-wider font-extrabold text-slate-800">Write a Review</h4>
                    <form onSubmit={handleReviewSubmit} className="space-y-4">
                      {reviewMessage && <p className="text-xs text-emerald-600 font-bold">{reviewMessage}</p>}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Your Name</label>
                          <input 
                            type="text" 
                            placeholder="Helen M."
                            value={reviewerName}
                            onChange={(e) => setReviewerName(e.target.value)}
                            className="w-full px-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:border-black focus:ring-1 focus:ring-black"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Rating</label>
                          <select 
                            value={rating}
                            onChange={(e) => setRating(parseInt(e.target.value))}
                            className="w-full px-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:border-black focus:ring-1 focus:ring-black font-bold"
                          >
                            <option value="5">5 Stars (Excellent)</option>
                            <option value="4">4 Stars (Good)</option>
                            <option value="3">3 Stars (Average)</option>
                            <option value="2">2 Stars (Below Average)</option>
                            <option value="1">1 Star (Poor)</option>
                          </select>
                        </div>
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Review Details</label>
                        <textarea 
                          rows="3"
                          placeholder="Tell us what you liked or disliked about this product..."
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          className="w-full px-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:border-black focus:ring-1 focus:ring-black"
                        ></textarea>
                      </div>
                      <button 
                        type="submit"
                        disabled={submittingReview}
                        className="py-2.5 px-6 rounded-xl bg-black text-white text-xs font-bold uppercase tracking-wider hover:bg-slate-800 transition cursor-pointer"
                      >
                        {submittingReview ? 'Submitting...' : 'Submit Review'}
                      </button>
                    </form>
                  </div>

                  {/* Reviewers List */}
                  <div className="space-y-4">
                    {reviews.length === 0 ? (
                      <p className="text-xs text-slate-400 text-center py-4">Be the first to review this product!</p>
                    ) : (
                      reviews.map((rev) => (
                        <div key={rev.id} className="border-b border-slate-100 pb-6 space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              {/* Avatar circle */}
                              <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-xs text-slate-700">
                                {rev.reviewer_name.slice(0,2)}
                              </div>
                              <div>
                                <span className="text-xs font-bold text-slate-900 block">{rev.reviewer_name}</span>
                                <div className="flex text-amber-400 text-[10px] mt-0.5">
                                  {Array.from({ length: 5 }).map((_, i) => (
                                    <span key={i}>{i < rev.rating ? '★' : '☆'}</span>
                                  ))}
                                </div>
                              </div>
                            </div>
                            <span className="text-[10px] text-slate-400 font-bold">{new Date(rev.created_at).toLocaleDateString()}</span>
                          </div>
                          
                          <p className="text-xs text-slate-600 leading-relaxed pl-12">{rev.comment}</p>

                          <div className="flex items-center gap-4 pl-12 pt-2 text-[10px] text-slate-400 font-bold uppercase">
                            <button className="hover:text-black cursor-pointer">Reply</button>
                            <button className="flex items-center gap-1 hover:text-black cursor-pointer">
                              <span>👍</span> {Math.floor(Math.random() * 20)}
                            </button>
                            <button className="flex items-center gap-1 hover:text-rose-500 cursor-pointer">
                              <span>👎</span> 0
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Selections, Price, Checkout Card */}
        <div className="lg:col-span-5 space-y-8 lg:sticky lg:top-24 self-start">
          
          <div className="space-y-4">
            <span className="text-[10px] uppercase font-black tracking-widest text-violet-600 bg-violet-50 px-3 py-1 rounded-full border border-violet-100">
              {product.category}
            </span>
            <h1 className="text-2xl font-black text-slate-900 leading-tight">
              {product.name}
            </h1>
            
            {/* Stars Summary */}
            <div className="flex items-center gap-2 text-xs font-bold">
              <span className="text-amber-400 text-sm">★</span>
              <span className="text-slate-800">{averageRating}</span>
              <span className="text-slate-300">|</span>
              <span className="text-slate-400 underline">{reviewCount} reviews</span>
            </div>

            {/* Price */}
            <div className="text-3xl font-black text-slate-900 pt-2">
              ${parseFloat(product.price).toFixed(2)}
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Color Selector */}
          {product.colors && product.colors.length > 0 && (
            <div className="space-y-2">
              <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider block">Color</span>
              <div className="flex gap-2.5">
                {product.colors.map(color => (
                  <button 
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                      selectedColor === color 
                        ? 'border-black bg-black text-white' 
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-400'
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Size Selector */}
          {product.sizes && product.sizes.length > 0 && (
            <div className="space-y-2">
              <div className="flex justify-between items-center text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">
                <span>Select Size</span>
                <span className="underline hover:text-black cursor-pointer">Size Guide</span>
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-4 gap-2">
                {product.sizes.map(size => (
                  <button 
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      selectedSize === size 
                        ? 'border-black bg-black text-white font-extrabold' 
                        : 'border-slate-150 bg-white text-slate-700 hover:border-slate-350'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity Selector */}
          <div className="space-y-2">
            <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider block">Quantity</span>
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setQuantity(q => Math.max(1, q - 1))}
                className="w-10 h-10 border border-slate-200 rounded-xl flex items-center justify-center hover:bg-slate-50 font-bold transition cursor-pointer"
              >
                -
              </button>
              <span className="w-8 text-center text-xs font-bold">{quantity}</span>
              <button 
                onClick={() => setQuantity(q => q + 1)}
                className="w-10 h-10 border border-slate-200 rounded-xl flex items-center justify-center hover:bg-slate-50 font-bold transition cursor-pointer"
              >
                +
              </button>
            </div>
          </div>

          {/* Add to Cart Actions */}
          <div className="flex gap-4 pt-4">
            <button
              onClick={handleAddToCart}
              className="flex-grow py-3 px-6 bg-black text-white hover:bg-slate-800 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
              </svg>
              Add to Cart
            </button>
            <button 
              onClick={() => dispatch(toggleWishlist(product))}
              className={`p-3 border rounded-xl transition cursor-pointer ${
                wishlistItems.some((item) => item.id === product.id)
                  ? 'border-[#f43f5e] text-[#f43f5e] bg-rose-50' 
                  : 'border-slate-200 hover:border-black text-slate-700'
              }`}
              aria-label="Toggle Wishlist"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill={wishlistItems.some((item) => item.id === product.id) ? '#f43f5e' : 'none'} viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
              </svg>
            </button>
          </div>

          <p className="text-[10px] text-slate-400 font-bold text-center">
            🚀 Free delivery on orders over $30.0
          </p>

          {/* Premium Brands Panel Mockup */}
          <div className="bg-[#fcfcfc] border border-slate-100 rounded-3xl p-5 space-y-4">
            <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider block">Popular Brands</span>
            <div className="grid grid-cols-5 gap-3 items-center justify-items-center">
              <span className="text-slate-400 font-bold text-[10px]">NIKE</span>
              <span className="text-slate-800 font-bold text-[10px]">REEBOK</span>
              <span className="text-slate-400 font-bold text-[10px]">ADIDAS</span>
              <span className="text-slate-400 font-bold text-[10px]">PUMA</span>
              <span className="text-slate-400 font-bold text-[10px]">TNF</span>
            </div>
            <button className="w-full py-2 bg-slate-50 border border-slate-150 rounded-xl text-[10px] font-extrabold uppercase text-slate-600 hover:bg-slate-100 transition cursor-pointer">
              View Brands
            </button>
          </div>

        </div>
      </div>

      {/* Similar Products section */}
      {similarProducts.length > 0 && (
        <div className="border-t border-slate-100 pt-10 space-y-6">
          <h2 className="text-lg font-black text-slate-900">Similar Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {similarProducts.map(prod => (
              <div key={prod.id} className="bg-white border border-slate-100 hover:border-slate-200 rounded-2xl p-4 flex flex-col justify-between shadow-sm transition">
                <Link to={`/product/${prod.id}`}>
                  <div className="h-32 w-full bg-[#f6f6f6] rounded-xl flex items-center justify-center p-3 mb-3 border border-slate-50">
                    <img src={prod.image_url} alt={prod.name} className="max-h-full max-w-full object-contain" />
                  </div>
                  <h3 className="font-bold text-xs text-slate-900 line-clamp-1 hover:text-violet-600 transition">{prod.name}</h3>
                  <p className="text-[11px] font-extrabold text-slate-800 mt-1">${parseFloat(prod.price).toFixed(2)}</p>
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
