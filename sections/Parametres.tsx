
import React, { useState } from 'react';
import { User } from '../types';

interface ParametresProps {
  user: User | null;
  onLogout: () => void;
}

type SettingsTab = 'profil' | 'operationnel' | 'systeme' | 'assistant';

const Parametres: React.FC<ParametresProps> = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('profil');
  const [notifs, setNotifs] = useState({
    sonore: true,
    push: true,
    emails: false,
    alertes_critiques: true
  });
  const [thresholds, setThresholds] = useState({
    batterie_critique: 15,
    vitesse_max: 90,
    refresh_rate: 5
  });

  if (!user) return (
    <div className="flex items-center justify-center h-64 glass-panel rounded-3xl border border-slate-800">
       <div className="text-center">
          <i className="fas fa-spinner animate-spin text-blue-500 text-3xl mb-4"></i>
          <p className="text-slate-500 font-black uppercase text-xs tracking-widest">Initialisation des protocoles...</p>
       </div>
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'profil':
        return (
          <div className="space-y-8 animate-fade-in">
            <div className="glass-panel p-8 rounded-[32px] border border-slate-800 shadow-xl space-y-8">
              <div className="flex flex-col md:flex-row items-center gap-8 border-b border-slate-800 pb-8">
                <div className="relative group">
                  <div className="w-32 h-32 rounded-[32px] bg-gradient-to-br from-blue-500 to-indigo-600 border-4 border-slate-900 shadow-2xl flex items-center justify-center text-5xl font-black text-white transform group-hover:rotate-3 transition-transform">
                    {user.nom.charAt(0)}
                  </div>
                  <button className="absolute -bottom-2 -right-2 w-10 h-10 rounded-xl bg-slate-900 border border-slate-700 text-slate-400 hover:text-blue-400 shadow-xl transition-all flex items-center justify-center">
                    <i className="fas fa-camera"></i>
                  </button>
                </div>
                <div className="text-center md:text-left">
                  <h2 className="text-3xl font-black text-white tracking-tight">{user.nom}</h2>
                  <div className="flex flex-wrap justify-center md:justify-start gap-2 mt-2">
                    <span className="text-blue-500 font-black uppercase tracking-widest text-[9px] bg-blue-500/10 px-3 py-1 rounded-full border border-blue-500/20">
                      {user.role}
                    </span>
                    <span className="text-slate-400 font-black uppercase tracking-widest text-[9px] bg-slate-800 px-3 py-1 rounded-full border border-slate-700">
                      ID: #{user.id.toString().padStart(4, '0')}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Nom Complet</label>
                  <input type="text" value={user.nom} readOnly className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl p-4 text-slate-300 font-bold outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Email Professionnel</label>
                  <input type="email" value={user.email} readOnly className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl p-4 text-slate-300 font-bold outline-none" />
                </div>
              </div>
            </div>
          </div>
        );
      case 'operationnel':
        return (
          <div className="space-y-8 animate-fade-in">
            <div className="glass-panel p-8 rounded-[32px] border border-slate-800 shadow-xl space-y-8">
              <h3 className="text-sm font-black text-white uppercase tracking-[0.2em] flex items-center gap-3 border-b border-slate-800 pb-4">
                <i className="fas fa-shield-halved text-blue-500"></i> Paramètres de Surveillance
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-xs font-black text-slate-200 uppercase">Seuil Batterie Critique</p>
                    </div>
                    <span className="text-xl font-black text-blue-400">{thresholds.batterie_critique}%</span>
                  </div>
                  <input 
                    type="range" min="5" max="40" value={thresholds.batterie_critique} 
                    onChange={(e) => setThresholds({...thresholds, batterie_critique: parseInt(e.target.value)})}
                    className="w-full h-2 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-blue-600" 
                  />
                </div>
              </div>
            </div>
          </div>
        );
      case 'assistant':
        return (
          <div className="space-y-8 animate-fade-in">
            <div className="glass-panel p-8 rounded-[32px] border border-slate-800 shadow-xl space-y-8">
              <div className="flex items-center gap-4 mb-2">
                <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 text-indigo-500 flex items-center justify-center text-xl shadow-lg border border-indigo-500/20">
                  <i className="fas fa-microchip"></i>
                </div>
                <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-[0.2em]">Assistant Automatisé Cortex</h3>
                </div>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-glow-blue uppercase">Paramètres Système</h1>
          <p className="text-slate-400 mt-1 font-medium">Configuration globale de l'écosystème de sécurité SecurityPro.</p>
        </div>
        <button className="bg-blue-600 hover:bg-blue-500 px-8 py-3 rounded-2xl font-black uppercase text-xs tracking-[0.2em] transition-all shadow-xl shadow-blue-900/40">
           Appliquer les Changements
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Navigation Sidebar */}
        <div className="w-full lg:w-72 space-y-2 lg:sticky lg:top-8">
          {[
            { id: 'profil', label: 'Mon Profil', icon: 'fa-user' },
            { id: 'operationnel', label: 'Opérations', icon: 'fa-tower-broadcast' },
            { id: 'assistant', label: 'Assistant Auto', icon: 'fa-brain' },
            { id: 'systeme', label: 'Maintenance', icon: 'fa-gears' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as SettingsTab)}
              className={`w-full flex items-center justify-between px-6 py-4 rounded-2xl transition-all font-black uppercase text-[10px] tracking-widest border ${
                activeTab === tab.id 
                ? 'bg-blue-600 text-white border-blue-500 shadow-xl shadow-blue-900/20 scale-[1.02]' 
                : 'bg-slate-900/50 text-slate-500 border-slate-800 hover:border-slate-700'
              }`}
            >
              <span className="flex items-center gap-4">
                <i className={`fas ${tab.icon} ${activeTab === tab.id ? 'text-white' : 'text-slate-600'}`}></i>
                {tab.label}
              </span>
              {activeTab === tab.id && <i className="fas fa-chevron-right text-[8px] opacity-50"></i>}
            </button>
          ))}

          <div className="mt-8 p-6 glass-panel rounded-3xl border border-slate-800 bg-red-500/5">
             <p className="text-[9px] font-black text-red-500 uppercase tracking-widest mb-2">Zone Critique</p>
             <button 
               onClick={onLogout}
               className="w-full py-3 bg-red-500 hover:bg-red-400 text-white text-[10px] font-black uppercase rounded-xl transition-all shadow-lg shadow-red-900/20"
             >
               Déconnexion Système
             </button>
          </div>
        </div>

        {/* Dynamic Content */}
        <div className="flex-1 w-full min-h-[600px]">
          {renderTabContent()}
        </div>
      </div>
    </div>
  );
};

export default Parametres;
