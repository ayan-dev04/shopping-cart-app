import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosClient from '../../api/axiosClient';
import { clearCart } from './cartSlice';

export const processCheckout = createAsyncThunk(
  'order/processCheckout',
  async ({ billing_address, payment_method, coupon_code }, { rejectWithValue, dispatch }) => {
    try {
      const response = await axiosClient.post('/api/checkout', {
        billing_address,
        payment_method,
        coupon_code,
      });
      dispatch(clearCart());
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  currentOrder: null,
  currentInvoice: null,
  loading: false,
  error: null,
  success: false,
};

const orderSlice = createSlice({
  name: 'order',
  initialState,
  reducers: {
    resetOrderState: (state) => {
      state.currentOrder = null;
      state.currentInvoice = null;
      state.loading = false;
      state.error = null;
      state.success = false;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(processCheckout.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(processCheckout.fulfilled, (state, action) => {
        state.loading = false;
        state.currentOrder = action.payload.order;
        state.currentInvoice = action.payload.invoice;
        state.success = true;
      })
      .addCase(processCheckout.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
      });
  },
});

export const { resetOrderState } = orderSlice.actions;
export default orderSlice.reducer;
