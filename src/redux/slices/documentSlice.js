import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchDocuments = createAsyncThunk('document/fetch', async (employeeId, { rejectWithValue }) => {
  try {
    const response = await api.get(`/documents/employee/${employeeId}`);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch documents');
  }
});

export const fetchAllDocumentsAdmin = createAsyncThunk('document/fetchAllAdmin', async (_, { rejectWithValue }) => {
  try {
    const response = await api.get('/documents/admin/all');
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch all documents');
  }
});

export const uploadDocument = createAsyncThunk('document/upload', async (formData, { rejectWithValue }) => {
  try {
    const response = await api.post('/documents/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data.document;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to upload document');
  }
});

export const updateDocumentStatus = createAsyncThunk('document/updateStatus', async ({ id, status, rejection_reason }, { rejectWithValue }) => {
  try {
    const response = await api.put(`/documents/${id}/status`, { status, rejection_reason });
    return response.data.document;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to update document status');
  }
});

export const deleteDocument = createAsyncThunk('document/delete', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/documents/${id}`);
    return id;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to delete document');
  }
});

const documentSlice = createSlice({
  name: 'document',
  initialState: {
    documents: [],
    allDocuments: [], // For admin view
    loading: false,
    error: null,
    successMessage: null,
  },
  reducers: {
    clearDocumentMessages: (state) => {
      state.error = null;
      state.successMessage = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Employee Docs
      .addCase(fetchDocuments.pending, (state) => { state.loading = true; })
      .addCase(fetchDocuments.fulfilled, (state, action) => {
        state.loading = false;
        state.documents = action.payload;
      })
      .addCase(fetchDocuments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch All Docs (Admin)
      .addCase(fetchAllDocumentsAdmin.pending, (state) => { state.loading = true; })
      .addCase(fetchAllDocumentsAdmin.fulfilled, (state, action) => {
        state.loading = false;
        state.allDocuments = action.payload;
      })
      .addCase(fetchAllDocumentsAdmin.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Upload
      .addCase(uploadDocument.pending, (state) => { state.loading = true; })
      .addCase(uploadDocument.fulfilled, (state, action) => {
        state.loading = false;
        state.documents.unshift(action.payload);
        state.allDocuments.unshift(action.payload); // If admin uploaded
        state.successMessage = 'Document uploaded successfully';
      })
      .addCase(uploadDocument.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update Status (Admin)
      .addCase(updateDocumentStatus.pending, (state) => { state.loading = true; })
      .addCase(updateDocumentStatus.fulfilled, (state, action) => {
        state.loading = false;
        state.allDocuments = state.allDocuments.map(doc => doc.id === action.payload.id ? action.payload : doc);
        state.successMessage = `Document ${action.payload.status.toLowerCase()} successfully`;
      })
      .addCase(updateDocumentStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Delete
      .addCase(deleteDocument.pending, (state) => { state.loading = true; })
      .addCase(deleteDocument.fulfilled, (state, action) => {
        state.loading = false;
        state.documents = state.documents.filter(d => d.id !== action.payload);
        state.allDocuments = state.allDocuments.filter(d => d.id !== action.payload);
        state.successMessage = 'Document deleted successfully';
      })
      .addCase(deleteDocument.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const { clearDocumentMessages } = documentSlice.actions;
export default documentSlice.reducer;
