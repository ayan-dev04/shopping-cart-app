import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { processCheckout, resetOrderState } from '../store/slices/orderSlice';

export default function CheckoutView() {
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();

  const { isAuthenticated } = useSelector((state) => state.auth);
  const { currentOrder, currentInvoice, loading, error, success } = useSelector((state) => state.order);

  const checkoutPricing = location.state || {
    subtotal: 0,
    discount: 0,
    tax: 0,
    total: 0,
    couponCode: null,
  };

  const [billingAddress, setBillingAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Credit Card');

  useEffect(() => {
    dispatch(resetOrderState());
  }, [dispatch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!billingAddress) {
      alert('Please enter a billing address.');
      return;
    }

    dispatch(
      processCheckout({
        billing_address: billingAddress,
        payment_method: paymentMethod,
        coupon_code: checkoutPricing.couponCode,
      })
    );
  };

  const handlePrint = () => {
    window.print();
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto py-20 px-6 text-center space-y-6">
        <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-12 h-12 text-amber-500 mx-auto mb-4 animate-pulse">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
          </svg>
          <h2 className="text-lg font-black text-slate-900 mb-2">Authentication Required</h2>
          <p className="text-xs text-slate-500 mb-6">
            You must login or register an account before proceeding to secure checkout.
          </p>
          <Link
            to="/auth"
            className="inline-block py-2.5 px-6 bg-black text-white hover:bg-slate-800 rounded-xl text-xs font-bold uppercase tracking-wider transition-all"
          >
            Go to Authentication
          </Link>
        </div>
      </div>
    );
  }

  // Invoice Success Screen (Matches the 1st reference image)
  if (success && currentOrder && currentInvoice) {
    return (
      <div className="max-w-2xl mx-auto py-12 px-6 space-y-6 print:py-0 print:px-0">
        <div className="bg-white border border-slate-150 rounded-3xl p-8 shadow-sm space-y-8 print:bg-white print:text-black print:border-none print:shadow-none">
          <div className="flex justify-between items-start border-b border-slate-100 pb-6">
            <div>
              <h2 className="text-2xl font-black text-slate-900">
                ZEPHYR INVOICE
              </h2>
              <p className="text-xs text-slate-400 mt-1">Permanent Financial Ledger Record</p>
            </div>
            <div className="text-right">
              <span className="inline-block text-[10px] font-black bg-emerald-50 border border-emerald-250 text-emerald-700 px-3 py-1 rounded-full uppercase">
                {currentInvoice.status}
              </span>
              <p className="text-xs font-bold text-slate-500 mt-2">
                {currentInvoice.invoice_number}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 text-xs border-b border-slate-100 pb-6">
            <div>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-extrabold">Billing Address</span>
              <p className="text-slate-700 font-bold mt-1 whitespace-pre-line">
                {currentInvoice.billing_address}
              </p>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-extrabold">Transaction Info</span>
              <p className="text-slate-700 font-bold mt-1">
                Method: {currentInvoice.payment_method}
              </p>
              <p className="text-slate-400 mt-1">
                Date: {new Date(currentInvoice.paid_at).toLocaleString()}
              </p>
            </div>
          </div>

          <div className="space-y-4 border-b border-slate-100 pb-6">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-extrabold">Financial Summary</span>
            <div className="space-y-2 text-xs text-slate-500">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="text-slate-800 font-bold">${parseFloat(currentOrder.subtotal).toFixed(2)}</span>
              </div>
              {parseFloat(currentOrder.discount) > 0 && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Discount</span>
                  <span className="font-bold">-${parseFloat(currentOrder.discount).toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Tax (18%)</span>
                <span className="text-slate-800 font-bold">${parseFloat(currentOrder.tax).toFixed(2)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-3 text-sm font-black text-slate-900">
                <span>Total Amount Paid</span>
                <span className="text-violet-600 text-base font-black">${parseFloat(currentOrder.total).toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="text-center text-[10px] text-slate-400 font-medium">
            Thank you for shopping at Zephyr! This document serves as an official receipt.
          </div>
        </div>

        <div className="flex gap-4 print:hidden">
          <button
            onClick={handlePrint}
            className="flex-1 py-3 px-6 bg-slate-100 hover:bg-slate-200 text-black rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer text-center border border-slate-200"
          >
            Print Invoice
          </button>
          <Link
            to="/"
            className="flex-1 py-3 px-6 bg-black text-white hover:bg-slate-800 rounded-xl text-xs font-bold uppercase tracking-wider text-center cursor-pointer"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  // Checkout Form
  return (
    <div className="max-w-xl mx-auto py-12 px-6">
      <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm space-y-6">
        <h2 className="text-lg font-black text-slate-900 border-b border-slate-100 pb-4 uppercase tracking-wider">Secure Checkout</h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1.5">
              Billing Address
            </label>
            <textarea
              rows={3}
              placeholder="123 Neo Lane, Cyber City, CC 90210"
              value={billingAddress}
              onChange={(e) => setBillingAddress(e.target.value)}
              className="w-full px-4 py-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-black text-slate-800 resize-none"
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1.5">
              Payment Method
            </label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full px-4 py-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-black text-slate-800 font-semibold"
            >
              <option value="Credit Card">Credit Card / Debit Card</option>
              <option value="PayPal">PayPal</option>
              <option value="UPI">UPI Transfer</option>
            </select>
          </div>

          <div className="bg-slate-50 p-4 border border-slate-100 rounded-2xl space-y-2 text-xs text-slate-500 font-medium">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="text-slate-800 font-bold">${checkoutPricing.subtotal.toFixed(2)}</span>
            </div>
            {checkoutPricing.discount > 0 && (
              <div className="flex justify-between text-emerald-600 font-bold">
                <span>Discount</span>
                <span>-${checkoutPricing.discount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Tax (18%)</span>
              <span className="text-slate-800 font-bold">${checkoutPricing.tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-150 pt-3 text-sm font-extrabold text-slate-900">
              <span>Total due</span>
              <span className="text-slate-950 text-base font-black">${checkoutPricing.total.toFixed(2)}</span>
            </div>
          </div>

          {error && (
            <div className="text-xs text-rose-600 font-bold bg-rose-50 border border-rose-100 p-3 rounded-xl">
              Checkout Failed: {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-black hover:bg-slate-800 text-white font-bold rounded-xl text-xs uppercase tracking-wider transition-all duration-300 cursor-pointer disabled:opacity-55"
          >
            {loading ? 'Processing Transaction...' : 'Complete Payment'}
          </button>
        </form>
      </div>
    </div>
  );
}
