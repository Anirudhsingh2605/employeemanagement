import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import attendanceReducer from './slices/attendanceSlice';
import leaveReducer from './slices/leaveSlice';
import salaryReducer from './slices/salarySlice';
import taskReducer from './slices/taskSlice';
import notificationReducer from './slices/notificationSlice';
import documentReducer from './slices/documentSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    attendance: attendanceReducer,
    leave: leaveReducer,
    salary: salaryReducer,
    task: taskReducer,
    notification: notificationReducer,
    document: documentReducer,
  },
});
