import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchAllLeaves = createAsyncThunk('leave/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const response = await api.get('/leaves');
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch leaves');
  }
});

export const fetchEmployeeLeaves = createAsyncThunk('leave/fetchEmployee', async (id, { rejectWithValue }) => {
  try {
    const response = await api.get(`/leaves/employee/${id}`);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch leaves');
  }
});

export const applyLeave = createAsyncThunk('leave/apply', async (leaveData, { rejectWithValue }) => {
  try {
    const response = await api.post('/leaves', leaveData);
    return response.data.leave;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to apply for leave');
  }
});

export const updateLeaveStatus = createAsyncThunk('leave/updateStatus', async ({ id, data }, { rejectWithValue }) => {
  try {
    const response = await api.put(`/leaves/${id}`, data);
    return response.data.leave;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to update leave status');
  }
});

export const deleteLeave = createAsyncThunk('leave/delete', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/leaves/${id}`);
    return id;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to delete leave');
  }
});

const leaveSlice = createSlice({
  name: 'leave',
  initialState: {
    records: [],
    loading: false,
    error: null,
    successMessage: null,
  },
  reducers: {
    clearLeaveMessages: (state) => {
      state.error = null;
      state.successMessage = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch All
      .addCase(fetchAllLeaves.pending, (state) => { state.loading = true; })
      .addCase(fetchAllLeaves.fulfilled, (state, action) => {
        state.loading = false;
        state.records = action.payload;
      })
      .addCase(fetchAllLeaves.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Employee Leaves
      .addCase(fetchEmployeeLeaves.pending, (state) => { state.loading = true; })
      .addCase(fetchEmployeeLeaves.fulfilled, (state, action) => {
        state.loading = false;
        state.records = action.payload;
      })
      .addCase(fetchEmployeeLeaves.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Apply Leave
      .addCase(applyLeave.pending, (state) => { 
        state.loading = true; 
        state.error = null;
        state.successMessage = null;
      })
      .addCase(applyLeave.fulfilled, (state, action) => {
        state.loading = false;
        state.records.unshift(action.payload);
        state.successMessage = 'Leave application submitted';
      })
      .addCase(applyLeave.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update Status
      .addCase(updateLeaveStatus.pending, (state) => { state.loading = true; })
      .addCase(updateLeaveStatus.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.records.findIndex(l => l.id === action.payload.id);
        if (index !== -1) {
          state.records[index] = action.payload;
        }
        state.successMessage = 'Leave status updated';
      })
      .addCase(updateLeaveStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Delete Leave
      .addCase(deleteLeave.pending, (state) => { state.loading = true; })
      .addCase(deleteLeave.fulfilled, (state, action) => {
        state.loading = false;
        state.records = state.records.filter(l => l.id !== action.payload);
        state.successMessage = 'Leave application deleted';
      })
      .addCase(deleteLeave.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const { clearLeaveMessages } = leaveSlice.actions;
export default leaveSlice.reducer;
