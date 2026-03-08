import React from 'react';
import Navbar from './Navbar';
import BottomNav from './BottomNav';

const PageLayout = ({ children, hideNavbar = false }) => (
  <div className="min-h-screen bg-background-dark text-slate-100">
    {!hideNavbar && <Navbar />}
    <main className="pb-24 md:pb-8">{children}</main>
    <BottomNav />
  </div>
);

export default PageLayout;
