import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchNotifications = createAsyncThunk('notification/fetch', async (employeeId, { rejectWithValue }) => {
  try {
    const response = await api.get(`/notifications/employee/${employeeId}`);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch notifications');
  }
});

export const deleteNotification = createAsyncThunk('notification/delete', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/notifications/${id}`);
    return id;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to delete notification');
  }
});

export const markAllNotificationsAsRead = createAsyncThunk('notification/markRead', async (employeeId, { rejectWithValue }) => {
  try {
    await api.put(`/notifications/employee/${employeeId}/read`);
    return employeeId;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to mark notifications as read');
  }
});

const notificationSlice = createSlice({
  name: 'notification',
  initialState: {
    notifications: [],
    loading: false,
    error: null,
    successMessage: null,
  },
  reducers: {
    clearNotificationMessages: (state) => {
      state.error = null;
      state.successMessage = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Notifications
      .addCase(fetchNotifications.pending, (state) => { state.loading = true; })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.loading = false;
        state.notifications = action.payload;
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Delete Notification
      .addCase(deleteNotification.pending, (state) => { state.loading = true; })
      .addCase(deleteNotification.fulfilled, (state, action) => {
        state.loading = false;
        state.notifications = state.notifications.filter(n => n.id !== action.payload);
        state.successMessage = 'Notification deleted successfully';
      })
      .addCase(deleteNotification.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Mark All As Read
      .addCase(markAllNotificationsAsRead.fulfilled, (state) => {
        state.notifications = state.notifications.map(n => ({ ...n, is_read: true }));
      });
  }
});

export const { clearNotificationMessages } = notificationSlice.actions;
export default notificationSlice.reducer;
