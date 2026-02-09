
import React, { useState } from 'react';
import { User } from '../types';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [authKey, setAuthKey] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (authKey.length < 8) {
      setError('Clé d\'autorisation invalide ou périmée.');
      return;
    }

    setIsLoading(true);
    
    // Simulation du protocole d'authentification Cortex
    setTimeout(() => {
      const mockUser: User = {
        id: 1,
        username: username,
        nom: 'Administrateur Principal',
        email: 'admin@securitypro.fr',
        role: 'superadmin',
        permissions: ['all']
      };
      onLogin(mockUser);
      setIsLoading(false);
    }, 2000);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#050b18] p-4 relative overflow-hidden">
      {/* Éléments de décorations dynamiques */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/10 blur-[150px] rounded-full animate-pulse-slow"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/10 blur-[120px] rounded-full animate-pulse-slow" style={{animationDelay: '1s'}}></div>
      
      <div className="w-full max-w-md glass-panel p-10 rounded-[45px] border border-white/10 shadow-2xl relative z-10 animate-fade-in">
        <div className="text-center mb-10 space-y-4">
          <div className="relative inline-block">
             <div className="absolute inset-0 bg-blue-500 blur-2xl opacity-20 animate-pulse"></div>
             <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-3xl relative z-10 flex items-center justify-center shadow-2xl shadow-blue-500/40 transform rotate-12 transition-transform hover:rotate-0 duration-500">
               <i className="fas fa-shield-halved text-white text-4xl transform -rotate-12 group-hover:rotate-0"></i>
             </div>
          </div>
          <div>
            <h1 className="text-3xl font-black tracking-tight text-white mb-1 uppercase italic">SecurityPro</h1>
            <p className="text-slate-500 font-bold text-[10px] uppercase tracking-[0.3em]">Cortex Automatic Gatekeeper</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-3 animate-shake">
               <i className="fas fa-triangle-exclamation text-red-500"></i>
               <span className="text-[10px] font-black text-red-400 uppercase tracking-widest">{error}</span>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Identifiant Système</label>
            <div className="relative group">
              <i className="fas fa-user-shield absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-blue-400 transition-colors"></i>
              <input 
                type="text" 
                required 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-slate-900/50 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50 transition-all text-white font-bold" 
                placeholder="Ex: ADMIN_01"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Mot de Passe</label>
            <div className="relative group">
              <i className="fas fa-fingerprint absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-blue-400 transition-colors"></i>
              <input 
                type="password" 
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-900/50 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50 transition-all text-white font-bold" 
                placeholder="••••••••"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-blue-500 uppercase tracking-widest ml-1">Clé d'Autorisation d'Accès</label>
            <div className="relative group">
              <i className="fas fa-key-skeleton absolute left-4 top-1/2 -translate-y-1/2 text-blue-500/50 group-focus-within:text-blue-400 transition-colors"></i>
              <input 
                type="text" 
                required 
                value={authKey}
                onChange={(e) => setAuthKey(e.target.value.toUpperCase())}
                className="w-full bg-blue-500/5 border border-blue-500/20 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/60 transition-all text-blue-400 font-mono font-bold tracking-[0.2em]" 
                placeholder="SEC-PRO-XXXX-XXXX"
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 flex gap-1">
                 <div className={`w-1 h-1 rounded-full ${authKey.length >= 8 ? 'bg-blue-500' : 'bg-slate-700'}`}></div>
                 <div className={`w-1 h-1 rounded-full ${authKey.length >= 12 ? 'bg-blue-500' : 'bg-slate-700'}`}></div>
              </div>
            </div>
            <p className="text-[8px] text-slate-600 font-bold uppercase ml-1">Requis pour l'accès aux serveurs Cortex</p>
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            className={`w-full py-4 mt-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-500 hover:to-indigo-600 text-white font-black uppercase text-xs tracking-[0.2em] shadow-xl shadow-blue-900/40 transition-all transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-3 ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
          >
            {isLoading ? (
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Vérification du Jeton...
              </div>
            ) : (
              <>
                <i className="fas fa-unlock-keyhole"></i>
                Initialiser l'Accès
              </>
            )}
          </button>
        </form>

        <div className="mt-10 pt-8 border-t border-white/5 text-center space-y-3">
          <p className="text-slate-600 text-[9px] font-black uppercase tracking-widest">
            Propulsé par <span className="text-blue-500 font-bold">Cortex Automatic Engine v4.2</span>
          </p>
          <p className="text-[8px] text-slate-700 font-medium px-4">
            L'accès non autorisé est strictement surveillé et enregistré par le protocole de sécurité SecurityPro.
          </p>
        </div>
      </div>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        .animate-shake { animation: shake 0.3s ease-in-out; }
        .animate-pulse-slow { animation: pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
      `}</style>
    </div>
  );
};

export default Login;
