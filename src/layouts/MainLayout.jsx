import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';

const MainLayout = ({ children }) => {
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);

  return (
    <div className="d-flex" style={{ minHeight: '100vh', backgroundColor: '#f4f7f6' }}>
      {/* Desktop Sidebar (hidden on mobile) */}
      <div className="d-none d-md-block">
        <Sidebar />
      </div>
      
      {/* Mobile Offcanvas Sidebar */}
      <Sidebar showMobile={showMobileSidebar} onHideMobile={() => setShowMobileSidebar(false)} isMobile={true} />

      <div className="flex-grow-1 d-flex flex-column" style={{ overflowX: 'hidden', width: '100%' }}>
        <Topbar toggleSidebar={() => setShowMobileSidebar(true)} />
        <div className="px-2 px-md-4 pb-4 w-100">
          {children}
        </div>
      </div>
    </div>
  );
};

export default MainLayout;
