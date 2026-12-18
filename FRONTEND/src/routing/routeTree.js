import { createRootRoute } from '@tanstack/react-router';
import RootLayout from '../RootLayout.jsx';
import { indexRoute } from './landing.route.js';
import { loginRoute, registerRoute } from './auth.route.js';
import { dashboardRoute } from './dashboard.js';
import { editMedicineRoute, newMedicineRoute } from './medicine.route.js';

export const rootRoute = createRootRoute({
  component: RootLayout,
});

export const routeTree = rootRoute.addChildren([
  indexRoute,
  loginRoute,
  registerRoute,
  dashboardRoute,
  newMedicineRoute,
  editMedicineRoute,
]);
