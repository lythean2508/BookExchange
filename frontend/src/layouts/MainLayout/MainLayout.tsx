import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

export const MainLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-surface-canvas text-text-primary font-body flex flex-col">
      <a className="skip-link" href="#main-content">Đến nội dung chính</a>
      <Navbar />
      <main id="main-content" className="page-container app-main">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default MainLayout;
