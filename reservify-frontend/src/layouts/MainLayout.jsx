import React from 'react';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import './MainLayout.css';

export default function MainLayout({ title, children, actions }) {
  return (
    <div className="main-layout">
      <Sidebar />
      <div className="main-content">
        <TopBar title={title}>{actions}</TopBar>
        <div className="content-area">
          {children}
        </div>
      </div>
    </div>
  );
}
