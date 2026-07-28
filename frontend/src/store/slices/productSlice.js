import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosClient from '../../api/axiosClient';

export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async ({ search, category, limit, offset }, { rejectWithValue }) => {
    try {
      const params = {};
      if (search) params.search = search;
      if (category) params.category = category;
      if (limit) params.limit = limit;
      if (offset) params.offset = offset;

      const response = await axiosClient.get('/api/products', { params });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  items: [],
  total: 0,
  limit: 12,
  offset: 0,
  category: '',
  search: '',
  loading: false,
  error: null,
};

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setSearch: (state, action) => {
      state.search = action.payload;
      state.offset = 0;
    },
    setCategory: (state, action) => {
      state.category = action.payload;
      state.offset = 0;
    },
    setPage: (state, action) => {
      state.offset = action.payload * state.limit;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.products;
        state.total = action.payload.pagination.total;
        state.limit = action.payload.pagination.limit;
        state.offset = action.payload.pagination.offset;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { setSearch, setCategory, setPage } = productSlice.actions;
export default productSlice.reducer;
