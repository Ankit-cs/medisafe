import React, { useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import AuthPage from './pages/AuthPage.jsx';
import Dashboard from './pages/Dashboard.jsx';
import MedicineForm from './pages/MedicineForm.jsx';
import Layout from './components/Layout.jsx';

const STORAGE='medisafe-session';
function readSession() {
  try {
    const value=JSON.parse(sessionStorage.getItem(STORAGE));
    return value?.token && value?.user?.id ? value : null;
  } catch { return null; }
}
export default function App() {
  const [session,setSession]=useState(readSession);
  const [notice,setNotice]=useState('');
  function signIn(data) {
    sessionStorage.setItem(STORAGE,JSON.stringify(data));
    setSession(data); setNotice('');
  }
  function logout() { sessionStorage.removeItem(STORAGE); setSession(null); setNotice(''); }
  useEffect(() => {
    const expire=() => { sessionStorage.removeItem(STORAGE); setSession(null); setNotice('Your session ended. Please sign in again.'); };
    window.addEventListener('medisafe:expired',expire);
    return () => window.removeEventListener('medisafe:expired',expire);
  },[]);
  function protectedPage(element) {
    return session ? <Layout user={session.user} onLogout={logout}>{element}</Layout> : <Navigate to="/login" replace/>;
  }
  return <Routes>
    <Route path="/" element={<Navigate to={session?'/dashboard':'/login'} replace/>}/>
    <Route path="/login" element={session?<Navigate to="/dashboard" replace/>:<AuthPage key="login" onSuccess={signIn} notice={notice}/>}/>
    <Route path="/register" element={session?<Navigate to="/dashboard" replace/>:<AuthPage key="register" register onSuccess={signIn}/>}/>
    <Route path="/dashboard" element={protectedPage(<Dashboard token={session?.token} user={session?.user}/>)}/>
    <Route path="/medicines/new" element={protectedPage(<MedicineForm key="new" token={session?.token}/>)}/>
    <Route path="/medicines/:id/edit" element={protectedPage(<MedicineForm key="edit" token={session?.token} edit/>)}/>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes>;
}
