import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  items: JSON.parse(localStorage.getItem('wishlist') || '[]'),
  showOnlyWishlist: false,
};

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    toggleWishlist: (state, action) => {
      const product = action.payload;
      const index = state.items.findIndex(item => item.id === product.id);
      if (index >= 0) {
        state.items.splice(index, 1);
      } else {
        state.items.push(product);
      }
      localStorage.setItem('wishlist', JSON.stringify(state.items));
    },
    setShowOnlyWishlist: (state, action) => {
      state.showOnlyWishlist = action.payload;
    },
    clearWishlist: (state) => {
      state.items = [];
      state.showOnlyWishlist = false;
      localStorage.removeItem('wishlist');
    }
  }
});

export const { toggleWishlist, setShowOnlyWishlist, clearWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;
