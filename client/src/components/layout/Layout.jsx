import React from 'react';
import { useApp } from '../../context/AppContext';
import Header from './Header';
import Sidebar from './Sidebar';
import SettingsPanel from '../settings/SettingsPanel';

const Layout = ({ children }) => {
  const { state, dispatch } = useApp();

  const handleToggleSidebar = () => {
    dispatch({ type: 'TOGGLE_SIDEBAR' });
  };

  return (
    <div className="h-screen flex flex-col bg-jarvis-bg text-white overflow-hidden">
      <Header onToggleSidebar={handleToggleSidebar} />
      <div className="flex-1 flex overflow-hidden">
        <Sidebar />
        <main className="flex-1 flex flex-col overflow-hidden relative">
          {children}
        </main>
        <SettingsPanel />
      </div>
    </div>
  );
};

export default Layout;
