import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  updateCartItemDb,
  updateCartItemLocal,
  deleteCartItemDb,
  deleteCartItemLocal,
} from '../store/slices/cartSlice';

export default function CartDrawer({ isOpen, onClose }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items } = useSelector((state) => state.cart);
  const { isAuthenticated } = useSelector((state) => state.auth);
  
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');

  if (!isOpen) return null;

  const handleUpdateQuantity = (item, delta) => {
    const newQty = item.quantity + delta;
    if (newQty <= 0) {
      handleRemoveItem(item.id);
      return;
    }
    if (newQty > item.stock_quantity) {
      alert(`Only ${item.stock_quantity} items available in stock.`);
      return;
    }

    if (isAuthenticated) {
      dispatch(updateCartItemDb({ id: item.id, quantity: newQty }));
    } else {
      dispatch(updateCartItemLocal({ id: item.id, quantity: newQty }));
    }
  };

  const handleRemoveItem = (itemId) => {
    if (isAuthenticated) {
      dispatch(deleteCartItemDb(itemId));
    } else {
      dispatch(deleteCartItemLocal(itemId));
    }
  };

  const handleApplyCoupon = () => {
    setCouponError('');
    if (couponCode.toUpperCase() === 'SAVE20') {
      setAppliedCoupon({ code: 'SAVE20', percent: 20 });
    } else {
      setCouponError('Invalid coupon code. Try SAVE20');
      setAppliedCoupon(null);
    }
  };

  const subtotal = items.reduce((acc, item) => acc + parseFloat(item.price) * item.quantity, 0);
  const discount = appliedCoupon ? (subtotal * appliedCoupon.percent) / 100 : 0;
  const taxableAmount = subtotal - discount;
  const tax = taxableAmount * 0.18;
  const total = taxableAmount + tax;

  const handleCheckout = () => {
    onClose();
    navigate('/checkout', {
      state: {
        subtotal,
        discount,
        tax,
        total,
        couponCode: appliedCoupon ? appliedCoupon.code : null,
      },
    });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex">
        <div className="w-screen max-w-md bg-white border-l border-slate-100 text-slate-900 flex flex-col justify-between shadow-2xl">
          {/* Header */}
          <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm uppercase tracking-wider font-extrabold text-slate-900 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
              </svg>
              Shopping Cart
            </h2>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-black transition-colors duration-200 cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Cart items list */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor" className="w-16 h-16 text-slate-300 mb-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
                </svg>
                <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Your cart is empty.</p>
                <button
                  onClick={onClose}
                  className="mt-3 text-xs font-bold text-violet-600 hover:underline cursor-pointer"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              items.map((item) => (
                <div key={item.id} className="flex gap-4 p-3 bg-slate-50 border border-slate-100 rounded-2xl">
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className="w-16 h-16 object-contain rounded-xl bg-white p-1 border border-slate-100"
                  />
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 line-clamp-1">{item.name}</h4>
                      <p className="text-xs font-bold text-slate-900 mt-1">${parseFloat(item.price).toFixed(2)}</p>
                    </div>

                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center border border-slate-200 rounded-lg bg-white">
                        <button
                          onClick={() => handleUpdateQuantity(item, -1)}
                          className="px-2 py-0.5 text-slate-500 hover:text-black font-bold cursor-pointer"
                        >
                          -
                        </button>
                        <span className="px-2 text-xs font-bold text-slate-800">{item.quantity}</span>
                        <button
                          onClick={() => handleUpdateQuantity(item, 1)}
                          className="px-2 py-0.5 text-slate-500 hover:text-black font-bold cursor-pointer"
                        >
                          +
                        </button>
                      </div>

                      <button
                        onClick={() => handleRemoveItem(item.id)}
                        className="text-xs font-bold text-rose-500 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer details */}
          {items.length > 0 && (
            <div className="border-t border-slate-100 bg-[#fafafa] p-6 space-y-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Promo Code (SAVE20)"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="flex-1 px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-black text-slate-800"
                />
                <button
                  onClick={handleApplyCoupon}
                  className="px-4 py-2 text-xs font-bold bg-black hover:bg-slate-800 rounded-xl text-white transition-all cursor-pointer"
                >
                  Apply
                </button>
              </div>
              {couponError && <p className="text-[10px] text-rose-500 font-bold">{couponError}</p>}
              {appliedCoupon && (
                <p className="text-[10px] text-emerald-600 font-bold">
                  Coupon applied: {appliedCoupon.code} ({appliedCoupon.percent}% Off)
                </p>
              )}

              <div className="space-y-1.5 text-xs text-slate-500 font-medium">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="text-slate-800 font-bold">${subtotal.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-bold">
                    <span>Discount</span>
                    <span>-${discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Tax (18%)</span>
                  <span className="text-slate-800 font-bold">${tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-3 text-sm font-extrabold text-slate-900">
                  <span>Total</span>
                  <span className="text-slate-950 text-base font-black">${total.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                className="w-full mt-2 py-3 bg-black hover:bg-slate-800 text-white rounded-xl text-xs font-bold tracking-wider uppercase transition-all duration-300 cursor-pointer"
              >
                Proceed To Checkout
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
