import React from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider, createRouter } from '@tanstack/react-router';
import { routeTree } from './routing/routeTree.js';
import store from './store/store.js';
import { clearSession } from './store/slice/authSlice.js';
import './styles.css';

export const queryClient = new QueryClient();

const router = createRouter({
  routeTree,
  context: {
    queryClient,
    store,
  },
});

window.addEventListener('medisafe:expired', () => {
  store.dispatch(clearSession('Your session ended. Please sign in again.'));
  router.navigate({ to: '/login', replace: true });
});

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </Provider>
  </React.StrictMode>
);
