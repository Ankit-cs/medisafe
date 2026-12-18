import React from 'react';
import { Link, useLocation } from '@tanstack/react-router';
import Brand from './Brand.jsx';
export default function Layout({user,onLogout,children}) {
  const location=useLocation();
  return <div className="app">
    <aside className="sidebar">
      <Brand/>
      <nav aria-label="Main navigation">
        <Link to="/dashboard" className={location.pathname==='/dashboard'?'nav active':'nav'}><span aria-hidden="true">▦</span> Dashboard</Link>
        <Link to="/medicines/new" className={location.pathname==='/medicines/new'?'nav active':'nav'}><span aria-hidden="true">＋</span> Add medicine</Link>
      </nav>
      <div className="sidebar-bottom"><div className="demo-note"><strong>Learning project</strong><p>Use fictional sample data only. Not a medical product.</p></div><div className="profile"><span className="avatar">{user.name.slice(0,1).toUpperCase()}</span><div className="profile-text"><strong>{user.name}</strong><small>Student demo</small></div></div><button className="logout" onClick={onLogout}>Sign out <span aria-hidden="true">↗</span></button></div>
    </aside>
    <main className="main"><div className="topbar"><span>{location.pathname==='/dashboard'?'Overview':'Medicine management'}</span><span className="local-clock">Local schedule</span></div><div className="content">{children}</div><footer>Educational application · Use sample data only</footer></main>
  </div>;
}
