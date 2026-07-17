import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchAllTasks = createAsyncThunk('task/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const response = await api.get('/tasks');
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch tasks');
  }
});

export const fetchEmployeeTasks = createAsyncThunk('task/fetchEmployee', async (id, { rejectWithValue }) => {
  try {
    const response = await api.get(`/tasks/employee/${id}`);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch employee tasks');
  }
});

export const createTask = createAsyncThunk('task/create', async (taskData, { rejectWithValue }) => {
  try {
    const response = await api.post('/tasks', taskData);
    return response.data.task;
  } catch (error) {
    console.error('Create Task Error:', error.response?.data);
    return rejectWithValue(error.response?.data?.error || error.response?.data?.message || 'Failed to create task');
  }
});

export const updateTask = createAsyncThunk('task/update', async ({ id, taskData }, { rejectWithValue }) => {
  try {
    const response = await api.put(`/tasks/${id}`, taskData);
    return response.data.task;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to update task');
  }
});

export const deleteTask = createAsyncThunk('task/delete', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/tasks/${id}`);
    return id;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to delete task');
  }
});

export const uploadTaskAttachment = createAsyncThunk('task/uploadAttachment', async ({ id, file }, { rejectWithValue }) => {
  try {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await api.put(`/tasks/${id}/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.task;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to upload attachment');
  }
});

const taskSlice = createSlice({
  name: 'task',
  initialState: {
    tasks: [],
    loading: false,
    error: null,
    successMessage: null,
  },
  reducers: {
    clearTaskMessages: (state) => {
      state.error = null;
      state.successMessage = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch All
      .addCase(fetchAllTasks.pending, (state) => { state.loading = true; })
      .addCase(fetchAllTasks.fulfilled, (state, action) => {
        state.loading = false;
        state.tasks = action.payload;
      })
      .addCase(fetchAllTasks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Employee
      .addCase(fetchEmployeeTasks.pending, (state) => { state.loading = true; })
      .addCase(fetchEmployeeTasks.fulfilled, (state, action) => {
        state.loading = false;
        state.tasks = action.payload;
      })
      .addCase(fetchEmployeeTasks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create Task
      .addCase(createTask.pending, (state) => { state.loading = true; })
      .addCase(createTask.fulfilled, (state, action) => {
        state.loading = false;
        state.tasks.unshift(action.payload);
        state.successMessage = 'Task created successfully';
      })
      .addCase(createTask.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update Task
      .addCase(updateTask.pending, (state) => { state.loading = true; })
      .addCase(updateTask.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.tasks.findIndex(t => t.id === action.payload.id);
        if (index !== -1) {
          state.tasks[index] = action.payload;
        }
        state.successMessage = 'Task updated successfully';
      })
      .addCase(updateTask.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Delete Task
      .addCase(deleteTask.pending, (state) => { state.loading = true; })
      .addCase(deleteTask.fulfilled, (state, action) => {
        state.loading = false;
        state.tasks = state.tasks.filter(t => t.id !== action.payload);
        state.successMessage = 'Task deleted successfully';
      })
      .addCase(deleteTask.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Upload Attachment
      .addCase(uploadTaskAttachment.pending, (state) => { state.loading = true; })
      .addCase(uploadTaskAttachment.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.tasks.findIndex(t => t.id === action.payload.id);
        if (index !== -1) {
          state.tasks[index] = action.payload;
        }
        state.successMessage = 'Attachment uploaded successfully';
      })
      .addCase(uploadTaskAttachment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const { clearTaskMessages } = taskSlice.actions;
export default taskSlice.reducer;
