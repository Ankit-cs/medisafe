import React from 'react';
import { createRoute, redirect, useNavigate } from '@tanstack/react-router';
import { useDispatch, useSelector } from 'react-redux';
import MedicineForm from '../pages/MedicineForm.jsx';
import Layout from '../components/Layout.jsx';
import { clearSession } from '../store/slice/authSlice.js';
import { rootRoute } from './routeTree.js';

function ProtectedMedicine({ edit = false }) {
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
    React.createElement(MedicineForm, {
      key: edit ? 'edit' : 'new',
      token: session.token,
      edit,
    })
  );
}

export const newMedicineRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/medicines/new',
  beforeLoad: ({ context }) => {
    if (!context.store.getState().auth.session) {
      throw redirect({ to: '/login', replace: true });
    }
  },
  component: () => React.createElement(ProtectedMedicine),
});

export const editMedicineRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/medicines/$id/edit',
  beforeLoad: ({ context }) => {
    if (!context.store.getState().auth.session) {
      throw redirect({ to: '/login', replace: true });
    }
  },
  component: () => React.createElement(ProtectedMedicine, { edit: true }),
});
