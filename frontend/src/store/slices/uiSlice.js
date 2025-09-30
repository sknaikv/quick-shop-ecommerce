import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  notifications: [],
  isLoading: false,
  theme: 'light',
  sidebarOpen: false,
  cartSidebarOpen: false,
  searchQuery: '',
  searchSuggestions: [],
  modal: {
    isOpen: false,
    type: null,
    data: null,
  },
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    // Notifications
    addNotification: (state, action) => {
      const notification = {
        id: Date.now() + Math.random(),
        type: action.payload.type || 'info',
        message: action.payload.message,
        duration: action.payload.duration || 5000,
        timestamp: new Date().toISOString(),
      };
      state.notifications.push(notification);
    },
    removeNotification: (state, action) => {
      state.notifications = state.notifications.filter(
        notification => notification.id !== action.payload
      );
    },
    clearNotifications: (state) => {
      state.notifications = [];
    },
    
    // Loading states
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    
    // Theme
    setTheme: (state, action) => {
      state.theme = action.payload;
      localStorage.setItem('theme', action.payload);
    },
    toggleTheme: (state) => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
      localStorage.setItem('theme', state.theme);
    },
    
    // Sidebar
    setSidebarOpen: (state, action) => {
      state.sidebarOpen = action.payload;
    },
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    
    // Cart sidebar
    setCartSidebarOpen: (state, action) => {
      state.cartSidebarOpen = action.payload;
    },
    toggleCartSidebar: (state) => {
      state.cartSidebarOpen = !state.cartSidebarOpen;
    },
    
    // Search
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },
    setSearchSuggestions: (state, action) => {
      state.searchSuggestions = action.payload;
    },
    clearSearch: (state) => {
      state.searchQuery = '';
      state.searchSuggestions = [];
    },
    
    // Modal
    openModal: (state, action) => {
      state.modal = {
        isOpen: true,
        type: action.payload.type,
        data: action.payload.data || null,
      };
    },
    closeModal: (state) => {
      state.modal = {
        isOpen: false,
        type: null,
        data: null,
      };
    },
  },
});

// Helper action creators
export const showSuccessNotification = (message) => (dispatch) => {
  dispatch(addNotification({ type: 'success', message }));
};

export const showErrorNotification = (message) => (dispatch) => {
  dispatch(addNotification({ type: 'error', message }));
};

export const showWarningNotification = (message) => (dispatch) => {
  dispatch(addNotification({ type: 'warning', message }));
};

export const showInfoNotification = (message) => (dispatch) => {
  dispatch(addNotification({ type: 'info', message }));
};

export const {
  addNotification,
  removeNotification,
  clearNotifications,
  setLoading,
  setTheme,
  toggleTheme,
  setSidebarOpen,
  toggleSidebar,
  setCartSidebarOpen,
  toggleCartSidebar,
  setSearchQuery,
  setSearchSuggestions,
  clearSearch,
  openModal,
  closeModal,
} = uiSlice.actions;

export default uiSlice.reducer;