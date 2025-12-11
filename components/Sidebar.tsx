import React from 'react';
import { Plus, MessageSquare, LogOut, Settings } from 'lucide-react';
import { User as UserType } from '../types';

interface SidebarProps {
  user: UserType;
  onNewChat: () => void;
  onLogout: () => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ user, onNewChat, onLogout, isOpen, setIsOpen }) => {
  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-30 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <div className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-sky-100 transform transition-transform duration-300 ease-in-out md:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex flex-col h-full p-4">
          
          {/* New Chat Button */}
          <button
            onClick={() => {
              onNewChat();
              if (window.innerWidth < 768) setIsOpen(false);
            }}
            className="flex items-center gap-3 w-full px-4 py-3 bg-sky-50 hover:bg-sky-100 text-slate-700 rounded-xl border border-sky-100 transition-all hover:border-sky-200 shadow-sm mb-6 group"
          >
            <div className="p-1 bg-orange-500 rounded-lg group-hover:rotate-90 transition-transform duration-300 text-white shadow-sm">
               <Plus size={16} />
            </div>
            <span className="font-medium text-sm">New Chat</span>
          </button>

          {/* Chat History Section (Static for now) */}
          <div className="flex-1 overflow-y-auto -mx-2 px-2">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 px-2">Recent</h3>
            <div className="space-y-1">
              {['Quantum Physics Explained', 'Recipe for Butter Chicken', 'React Hooks Tutorial', 'Philosophy of Yoga'].map((chat, i) => (
                <button
                  key={i}
                  className="w-full text-left px-3 py-2.5 rounded-lg text-slate-600 hover:text-sky-700 hover:bg-sky-50 text-sm transition-colors truncate flex items-center gap-3"
                >
                  <MessageSquare size={14} className="flex-shrink-0 text-slate-400" />
                  <span className="truncate">{chat}</span>
                </button>
              ))}
            </div>
          </div>

          {/* User Profile Section */}
          <div className="mt-4 pt-4 border-t border-sky-100">
            <div className="flex items-center gap-3 px-2 mb-4">
              {user.avatar ? (
                <img src={user.avatar} alt={user.name} className="w-9 h-9 rounded-full bg-sky-100" />
              ) : (
                <div className="w-9 h-9 rounded-full bg-sky-100 flex items-center justify-center text-sky-700 font-bold">
                  {user.name.charAt(0)}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-800 truncate">{user.name}</p>
                <p className="text-xs text-slate-500 truncate">{user.email}</p>
              </div>
            </div>

            <button 
              className="flex items-center gap-3 w-full px-3 py-2 text-slate-500 hover:text-slate-800 hover:bg-sky-50 rounded-lg text-sm transition-colors"
            >
              <Settings size={16} />
              <span>Settings</span>
            </button>
            
            <button 
              onClick={onLogout}
              className="flex items-center gap-3 w-full px-3 py-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg text-sm transition-colors mt-1"
            >
              <LogOut size={16} />
              <span>Sign out</span>
            </button>
          </div>

        </div>
      </div>
    </>
  );
};