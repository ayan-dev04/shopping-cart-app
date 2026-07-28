import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { loginUser, registerUser } from '../store/slices/authSlice';

export default function AuthView() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [validationError, setValidationError] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');

    if (!email || !password) {
      setValidationError('Please fill in all fields.');
      return;
    }

    if (isLogin) {
      dispatch(loginUser({ email, password }));
    } else {
      dispatch(registerUser({ email, password }));
    }
  };

  return (
    <div className="max-w-md w-full mx-auto px-6 py-16 flex flex-col justify-center min-h-[70vh]">
      <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-xl font-black tracking-tight text-slate-900 uppercase">
            {isLogin ? 'Sign in to Zephyr' : 'Create your account'}
          </h2>
          <p className="text-xs text-slate-400">
            {isLogin ? 'Enter your credentials to manage your cart and check out.' : 'Register to synchronize your guest cart items.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-black text-slate-800"
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1.5">
              Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-black text-slate-800"
            />
          </div>

          {(validationError || error) && (
            <div className="text-xs text-rose-600 font-bold bg-rose-50 border border-rose-100 p-3 rounded-xl">
              {validationError || error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-black hover:bg-slate-800 text-white font-bold rounded-xl text-xs uppercase tracking-wider transition-all duration-300 cursor-pointer disabled:opacity-55"
          >
            {loading ? 'Processing...' : isLogin ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="text-center pt-4 border-t border-slate-100">
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setValidationError('');
            }}
            className="text-xs font-bold text-slate-500 hover:text-black transition-colors cursor-pointer"
          >
            {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
          </button>
        </div>
      </div>
    </div>
  );
}
