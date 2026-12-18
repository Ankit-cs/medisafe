import React from 'react';
import { createRoute, redirect, useNavigate } from '@tanstack/react-router';
import { useDispatch, useSelector } from 'react-redux';
import AuthPage from '../pages/AuthPage.jsx';
import { setSession } from '../store/slice/authSlice.js';
import { rootRoute } from './routeTree.js';

function LoginRouteComponent() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const notice = useSelector((state) => state.auth.notice);

  return React.createElement(AuthPage, {
    key: 'login',
    notice,
    onSuccess: (data) => {
      dispatch(setSession(data));
      navigate({ to: '/dashboard', replace: true });
    },
  });
}

function RegisterRouteComponent() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  return React.createElement(AuthPage, {
    key: 'register',
    register: true,
    onSuccess: (data) => {
      dispatch(setSession(data));
      navigate({ to: '/dashboard', replace: true });
    },
  });
}

export const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  beforeLoad: ({ context }) => {
    if (context.store.getState().auth.session) {
      throw redirect({ to: '/dashboard', replace: true });
    }
  },
  component: LoginRouteComponent,
});

export const registerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/register',
  beforeLoad: ({ context }) => {
    if (context.store.getState().auth.session) {
      throw redirect({ to: '/dashboard', replace: true });
    }
  },
  component: RegisterRouteComponent,
});
