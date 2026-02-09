
import React from 'react';
import { User } from '../types';

interface HeaderProps {
  user: User;
  onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ user }) => {
  if (!user) return null;

  return (
    <header className="h-20 px-8 flex items-center justify-between glass-panel border-b border-slate-800 z-10">
      <div className="flex-1 max-w-xl">
        <div className="relative group">
          <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-400 transition-colors"></i>
          <input 
            type="text" 
            placeholder="Rechercher des agents, des sites, des alertes..." 
            className="w-full bg-slate-900/50 border border-slate-800 rounded-full py-2.5 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50 transition-all text-sm"
          />
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-4 border-r border-slate-800 pr-6">
          <button className="relative p-2 text-slate-400 hover:text-blue-400 transition-colors">
            <i className="fas fa-bell text-xl"></i>
            <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 border-2 border-slate-900 rounded-full text-[10px] flex items-center justify-center text-white font-bold animate-pulse">3</span>
          </button>
          <button className="p-2 text-slate-400 hover:text-blue-400 transition-colors">
            <i className="fas fa-gear text-xl"></i>
          </button>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-slate-100 leading-tight">{user?.nom || 'Chargement...'}</p>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">{user?.role || 'Utilisateur'}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 border border-white/10 flex items-center justify-center font-bold text-white shadow-lg">
            {user?.nom?.charAt(0) || '?'}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
