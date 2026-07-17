import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchAllAttendance = createAsyncThunk('attendance/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const response = await api.get('/attendance');
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch attendance');
  }
});

export const fetchEmployeeAttendance = createAsyncThunk('attendance/fetchEmployee', async (id, { rejectWithValue }) => {
  try {
    const response = await api.get(`/attendance/employee/${id}`);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch attendance');
  }
});

export const markAttendance = createAsyncThunk('attendance/mark', async (attendanceData, { rejectWithValue }) => {
  try {
    const response = await api.post('/attendance', attendanceData);
    return response.data.attendance;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to mark attendance');
  }
});

export const updateAttendance = createAsyncThunk('attendance/update', async ({ id, data }, { rejectWithValue }) => {
  try {
    const response = await api.put(`/attendance/${id}`, data);
    return response.data.attendance;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to update attendance');
  }
});

export const deleteAttendance = createAsyncThunk('attendance/delete', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/attendance/${id}`);
    return id;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to delete attendance');
  }
});

const attendanceSlice = createSlice({
  name: 'attendance',
  initialState: {
    records: [],
    loading: false,
    error: null,
    successMessage: null,
  },
  reducers: {
    clearAttendanceMessages: (state) => {
      state.error = null;
      state.successMessage = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch All
      .addCase(fetchAllAttendance.pending, (state) => { state.loading = true; })
      .addCase(fetchAllAttendance.fulfilled, (state, action) => {
        state.loading = false;
        state.records = action.payload;
      })
      .addCase(fetchAllAttendance.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Employee
      .addCase(fetchEmployeeAttendance.pending, (state) => { state.loading = true; })
      .addCase(fetchEmployeeAttendance.fulfilled, (state, action) => {
        state.loading = false;
        state.records = action.payload;
      })
      .addCase(fetchEmployeeAttendance.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Mark
      .addCase(markAttendance.pending, (state) => { state.loading = true; })
      .addCase(markAttendance.fulfilled, (state, action) => {
        state.loading = false;
        state.records.unshift(action.payload);
        state.successMessage = 'Attendance marked successfully';
      })
      .addCase(markAttendance.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update
      .addCase(updateAttendance.pending, (state) => { state.loading = true; })
      .addCase(updateAttendance.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.records.findIndex(a => a.id === action.payload.id);
        if (index !== -1) {
          state.records[index] = action.payload;
        }
        state.successMessage = 'Attendance updated successfully';
      })
      .addCase(updateAttendance.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Delete
      .addCase(deleteAttendance.pending, (state) => { state.loading = true; })
      .addCase(deleteAttendance.fulfilled, (state, action) => {
        state.loading = false;
        state.records = state.records.filter(a => a.id !== action.payload);
        state.successMessage = 'Attendance deleted successfully';
      })
      .addCase(deleteAttendance.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const { clearAttendanceMessages } = attendanceSlice.actions;
export default attendanceSlice.reducer;
