import React from 'react';
import { createRoute, redirect, useNavigate } from '@tanstack/react-router';
import { useDispatch, useSelector } from 'react-redux';
import Dashboard from '../pages/Dashboard.jsx';
import Layout from '../components/Layout.jsx';
import { clearSession } from '../store/slice/authSlice.js';
import { rootRoute } from './routeTree.js';

function DashboardRouteComponent() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const session = useSelector((state) => state.auth.session);

  if (!session) return null;

  return React.createElement(
    Layout,
    {
      user: session.user,
      onLogout: () => {
        dispatch(clearSession(''));
        navigate({ to: '/', replace: true });
      },
    },
    React.createElement(Dashboard, { token: session.token, user: session.user })
  );
}

export const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/dashboard',
  beforeLoad: ({ context }) => {
    if (!context.store.getState().auth.session) {
      throw redirect({ to: '/login', replace: true });
    }
  },
  component: DashboardRouteComponent,
});
