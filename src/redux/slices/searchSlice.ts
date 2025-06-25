import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Movie } from '@/types';

interface SearchState {
  keyword: string;
  results: Movie[];
  loading: boolean;
  error: string | null;
  totalItems: number;
  currentPage: number;
  totalPages: number;
}

const initialState: SearchState = {
  keyword: '',
  results: [],
  loading: false,
  error: null,
  totalItems: 0,
  currentPage: 1,
  totalPages: 1,
};

// Async thunk for searching movies
export const searchMovies = createAsyncThunk(
  'search/searchMovies',
  async ({ keyword, page = 1 }: { keyword: string; page?: number }, { rejectWithValue }) => {
    try {
      const response = await fetch(`/api/proxy/tim-kiem?keyword=${encodeURIComponent(keyword)}&page=${page}`);
      
      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      
      if (!data.status) {
        throw new Error('Failed to search movies');
      }
      
      return {
        results: data.data.items,
        pagination: {
          currentPage: data.data.params.pagination.currentPage,
          totalPages: data.data.params.pagination.totalPages,
          totalItems: data.data.params.pagination.totalItems,
        },
      };
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to search movies');
    }
  }
);

const searchSlice = createSlice({
  name: 'search',
  initialState,
  reducers: {
    setKeyword: (state, action: PayloadAction<string>) => {
      state.keyword = action.payload;
    },
    resetSearch: (state) => {
      state.results = [];
      state.error = null;
      state.totalItems = 0;
      state.totalPages = 1;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(searchMovies.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchMovies.fulfilled, (state, action) => {
        state.loading = false;
        state.results = action.payload.results;
        state.currentPage = action.payload.pagination.currentPage;
        state.totalPages = action.payload.pagination.totalPages;
        state.totalItems = action.payload.pagination.totalItems;
      })
      .addCase(searchMovies.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { setKeyword, resetSearch } = searchSlice.actions;
export default searchSlice.reducer; 