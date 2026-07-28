import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosClient from '../../api/axiosClient';

export const fetchCart = createAsyncThunk(
  'cart/fetchCart',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosClient.get('/api/cart');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const addToCartDb = createAsyncThunk(
  'cart/addToCartDb',
  async ({ product, quantity }, { rejectWithValue }) => {
    try {
      const response = await axiosClient.post('/api/cart', {
        product_id: product.id,
        quantity,
      });
      return { cartItem: response.data.cartItem, product };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateCartItemDb = createAsyncThunk(
  'cart/updateCartItemDb',
  async ({ id, quantity }, { rejectWithValue }) => {
    try {
      const response = await axiosClient.put(`/api/cart/${id}`, { quantity });
      return response.data.cartItem;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteCartItemDb = createAsyncThunk(
  'cart/deleteCartItemDb',
  async (id, { rejectWithValue }) => {
    try {
      await axiosClient.delete(`/api/cart/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const syncCart = createAsyncThunk(
  'cart/syncCart',
  async (cartItems, { rejectWithValue }) => {
    try {
      const response = await axiosClient.post('/api/cart/sync', { cartItems });
      return response.data.cart;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  items: [],
  loading: false,
  error: null,
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    initializeCart: (state, action) => {
      const isAuth = action.payload;
      if (!isAuth) {
        const local = localStorage.getItem('guestCart');
        state.items = local ? JSON.parse(local) : [];
      }
    },
    addToCartLocal: (state, action) => {
      const { product, quantity } = action.payload;
      const existing = state.items.find(item => item.product_id === product.id);
      if (existing) {
        existing.quantity += quantity;
      } else {
        state.items.push({
          id: Math.random().toString(36).substring(2, 9),
          product_id: product.id,
          quantity,
          name: product.name,
          price: product.price,
          image_url: product.image_url,
          stock_quantity: product.stock_quantity,
        });
      }
      localStorage.setItem('guestCart', JSON.stringify(state.items));
    },
    updateCartItemLocal: (state, action) => {
      const { id, quantity } = action.payload;
      const item = state.items.find(item => item.id === id);
      if (item) {
        item.quantity = quantity;
      }
      localStorage.setItem('guestCart', JSON.stringify(state.items));
    },
    deleteCartItemLocal: (state, action) => {
      state.items = state.items.filter(item => item.id !== action.payload);
      localStorage.setItem('guestCart', JSON.stringify(state.items));
    },
    clearCart: (state) => {
      state.items = [];
      localStorage.removeItem('guestCart');
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(addToCartDb.fulfilled, (state, action) => {
        const { cartItem, product } = action.payload;
        const existing = state.items.find(item => item.product_id === cartItem.product_id);
        if (existing) {
          existing.quantity = cartItem.quantity;
          existing.id = cartItem.id;
        } else {
          state.items.push({
            id: cartItem.id,
            product_id: cartItem.product_id,
            quantity: cartItem.quantity,
            name: product.name,
            price: product.price,
            image_url: product.image_url,
            stock_quantity: product.stock_quantity,
          });
        }
      })
      .addCase(updateCartItemDb.fulfilled, (state, action) => {
        const updated = action.payload;
        const item = state.items.find(item => item.id === updated.id);
        if (item) {
          item.quantity = updated.quantity;
        }
      })
      .addCase(deleteCartItemDb.fulfilled, (state, action) => {
        state.items = state.items.filter(item => item.id !== action.payload);
      })
      .addCase(syncCart.fulfilled, (state, action) => {
        state.items = action.payload;
      });
  },
});

export const {
  initializeCart,
  addToCartLocal,
  updateCartItemLocal,
  deleteCartItemLocal,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;
