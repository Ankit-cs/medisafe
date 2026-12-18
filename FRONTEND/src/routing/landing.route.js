import React from 'react';
import { createRoute } from '@tanstack/react-router';
import LandingPage from '../pages/LandingPage.jsx';
import { rootRoute } from './routeTree.js';

export const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: () => React.createElement(LandingPage),
});
