import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

// Async Thunks
export const fetchAllSalaries = createAsyncThunk('salary/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const response = await api.get('/salary');
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch salaries');
  }
});

export const fetchEmployeeSalaries = createAsyncThunk('salary/fetchEmployee', async (employee_id, { rejectWithValue }) => {
  try {
    const response = await api.get(`/salary/employee/${employee_id}`);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch employee salaries');
  }
});

export const addSalary = createAsyncThunk('salary/add', async (salaryData, { rejectWithValue }) => {
  try {
    const response = await api.post('/salary', salaryData);
    return response.data.salary;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to add salary record');
  }
});

export const updateSalary = createAsyncThunk('salary/update', async ({ id, salaryData }, { rejectWithValue }) => {
  try {
    const response = await api.put(`/salary/${id}`, salaryData);
    return response.data.salary;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to update salary record');
  }
});

export const deleteSalary = createAsyncThunk('salary/delete', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/salary/${id}`);
    return id;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to delete salary record');
  }
});

// Slice
const salarySlice = createSlice({
  name: 'salary',
  initialState: {
    salaries: [],
    loading: false,
    error: null,
    successMessage: null
  },
  reducers: {
    clearSalaryError: (state) => {
      state.error = null;
    },
    clearSalarySuccess: (state) => {
      state.successMessage = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch All
      .addCase(fetchAllSalaries.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAllSalaries.fulfilled, (state, action) => {
        state.loading = false;
        state.salaries = action.payload;
      })
      .addCase(fetchAllSalaries.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Employee Salaries
      .addCase(fetchEmployeeSalaries.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEmployeeSalaries.fulfilled, (state, action) => {
        state.loading = false;
        state.salaries = action.payload;
      })
      .addCase(fetchEmployeeSalaries.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Add
      .addCase(addSalary.pending, (state) => {
        state.loading = true;
      })
      .addCase(addSalary.fulfilled, (state, action) => {
        state.loading = false;
        state.successMessage = 'Salary record added successfully!';
      })
      .addCase(addSalary.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update
      .addCase(updateSalary.pending, (state) => {
        state.loading = true;
      })
      .addCase(updateSalary.fulfilled, (state, action) => {
        state.loading = false;
        state.successMessage = 'Salary record updated successfully!';
      })
      .addCase(updateSalary.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Delete
      .addCase(deleteSalary.pending, (state) => {
        state.loading = true;
      })
      .addCase(deleteSalary.fulfilled, (state, action) => {
        state.loading = false;
        state.salaries = state.salaries.filter(s => s.id !== action.payload);
        state.successMessage = 'Salary record deleted successfully!';
      })
      .addCase(deleteSalary.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const { clearSalaryError, clearSalarySuccess } = salarySlice.actions;
export default salarySlice.reducer;
