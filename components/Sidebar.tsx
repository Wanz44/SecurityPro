
import React from 'react';
import { SECTIONS } from '../constants';

interface SidebarProps {
  activeSection: string;
  onNavigate: (id: string) => void;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeSection, onNavigate, onLogout }) => {
  return (
    <aside className="w-20 md:w-64 flex flex-col h-screen glass-panel border-r border-slate-800 transition-all duration-300">
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-900/40">
          <i className="fas fa-shield-halved text-white text-xl"></i>
        </div>
        <span className="hidden md:block font-bold text-xl tracking-tight text-glow-blue">SecurityPro</span>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-2">
        {SECTIONS.map((section) => (
          <button
            key={section.id}
            onClick={() => onNavigate(section.id)}
            className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 group ${
              activeSection === section.id 
              ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.1)]' 
              : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
            }`}
          >
            <span className={`text-xl ${activeSection === section.id ? 'text-blue-400' : 'group-hover:text-slate-200'}`}>
              {section.icon}
            </span>
            <span className="hidden md:block font-medium">{section.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-4 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-all"
        >
          <i className="fas fa-right-from-bracket text-xl"></i>
          <span className="hidden md:block font-medium">Déconnexion</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
