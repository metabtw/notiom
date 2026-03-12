import React from 'react';
import { Sidebar } from './Sidebar';
import { useAppStore } from '../../store/useAppStore';
import { Menu } from 'lucide-react';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { sidebarOpen, toggleSidebar } = useAppStore();

  return (
    <div className="flex h-screen w-full bg-white overflow-hidden font-sans text-gray-900">
      <Sidebar />
      
      <main className="flex-1 flex flex-col h-full relative overflow-hidden">
        {/* Topbar for mobile or when sidebar is closed */}
        {!sidebarOpen && (
          <div className="absolute top-4 left-4 z-10">
            <button 
              onClick={toggleSidebar}
              className="p-2 bg-white border border-black/10 rounded-md text-gray-500 hover:text-gray-900 hover:bg-gray-50 transition-colors shadow-sm"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        )}
        
        {/* Main Content Area */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-4xl mx-auto px-8 py-12 md:px-12 md:py-16 h-full">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
