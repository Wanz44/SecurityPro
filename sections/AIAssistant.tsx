
import React, { useState } from 'react';
import { Agent, Site, Alerte } from '../types';
import { analyzeSecurityData, optimizeLogistics } from '../geminiService';

interface AIAssistantProps {
  agents: Agent[];
  sites: Site[];
  alertes: Alerte[];
}

const AIAssistant: React.FC<AIAssistantProps> = ({ agents, sites, alertes }) => {
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeMode, setActiveMode] = useState<'analytics' | 'logistics'>('analytics');

  const handleAction = async () => {
    if (!query && activeMode === 'logistics') return;
    
    setIsLoading(true);
    setResponse('');
    
    try {
      if (activeMode === 'analytics') {
        const dataStr = `Agents: ${agents.length}, Sites: ${sites.length}, Alertes: ${alertes.length}. Dernières alertes: ${alertes.slice(0,5).map(a => a.type).join(', ')}.`;
        const result = await analyzeSecurityData(dataStr);
        setResponse(result || "Aucune analyse disponible.");
      } else {
        const result = await optimizeLogistics(query);
        setResponse(result || "Aucun résultat logistique.");
      }
    } catch (error) {
      setResponse("Une erreur est survenue lors de l'interaction avec le système automatisé.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-extrabold tracking-tighter text-glow-blue bg-gradient-to-r from-blue-400 to-indigo-500 bg-clip-text text-transparent">
          Cortex Analyse Automatisée
        </h1>
        <p className="text-slate-400">Assistant de traitement automatisé de niveau 3 pour le gardiennage professionnel.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button 
          onClick={() => setActiveMode('analytics')}
          className={`p-6 rounded-3xl border transition-all flex flex-col items-center text-center gap-4 ${
            activeMode === 'analytics' ? 'bg-blue-600/20 border-blue-500 shadow-lg' : 'bg-slate-900 border-slate-800 opacity-60 hover:opacity-100'
          }`}
        >
          <div className="w-16 h-16 rounded-2xl bg-blue-500 flex items-center justify-center text-white shadow-xl shadow-blue-900/40">
            <i className="fas fa-microchip text-2xl"></i>
          </div>
          <div>
            <h3 className="font-bold text-lg">Analytique Automatique</h3>
            <p className="text-xs text-slate-400">Analyse instantanée des KPI et des tendances actuelles.</p>
          </div>
        </button>

        <button 
          onClick={() => setActiveMode('logistics')}
          className={`p-6 rounded-3xl border transition-all flex flex-col items-center text-center gap-4 ${
            activeMode === 'logistics' ? 'bg-indigo-600/20 border-indigo-500 shadow-lg' : 'bg-slate-900 border-slate-800 opacity-60 hover:opacity-100'
          }`}
        >
          <div className="w-16 h-16 rounded-2xl bg-indigo-500 flex items-center justify-center text-white shadow-xl shadow-indigo-900/40">
            <i className="fas fa-brain text-2xl"></i>
          </div>
          <div>
            <h3 className="font-bold text-lg">Optimisation Automatisée</h3>
            <p className="text-xs text-slate-400">Traitement complexe pour la logistique et les plannings.</p>
          </div>
        </button>
      </div>

      <div className="glass-panel p-8 rounded-[32px] border border-slate-800 shadow-2xl space-y-6">
        {activeMode === 'logistics' && (
          <div className="space-y-3">
            <label className="text-sm font-bold text-slate-400 uppercase tracking-widest px-1">Votre Problème Logistique</label>
            <textarea 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Exemple: 'Comment optimiser les rondes de 10 agents sur 3 sites distants de 5km pour minimiser le temps de réponse ?'"
              className="w-full h-32 bg-slate-950 border border-slate-800 rounded-2xl p-4 focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500/50 transition-all text-slate-200"
            />
          </div>
        )}

        <button 
          onClick={handleAction}
          disabled={isLoading}
          className={`w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all ${
            isLoading 
            ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
            : activeMode === 'analytics' 
              ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/30' 
              : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-900/30'
          }`}
        >
          {isLoading ? (
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin"></div>
              {activeMode === 'logistics' ? "Calcul automatisé en cours..." : "Analyse automatique en cours..."}
            </div>
          ) : (
            <>
              <i className={`fas ${activeMode === 'analytics' ? 'fa-bolt' : 'fa-wand-magic-sparkles'}`}></i>
              {activeMode === 'analytics' ? "Lancer l'Analyse Automatique" : "Générer Solution Automatisée"}
            </>
          )}
        </button>

        {response && (
          <div className="mt-8 space-y-4 animate-slide-up">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
              <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400">
                <i className="fas fa-comment-dots"></i>
              </div>
              <h4 className="font-bold text-slate-200">Rapport de Traitement Automatisé</h4>
            </div>
            <div className="bg-slate-950/50 p-6 rounded-2xl border border-slate-800 prose prose-invert max-w-none text-slate-300 leading-relaxed overflow-hidden whitespace-pre-wrap">
              {response}
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          "Quels sont les sites les plus à risque ?",
          "Optimiser les pauses des agents",
          "Analyse de la performance mensuelle"
        ].map(prompt => (
          <button 
            key={prompt}
            onClick={() => { setActiveMode('logistics'); setQuery(prompt); }}
            className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-xs font-medium text-slate-400 hover:border-blue-500/50 hover:text-slate-200 transition-all text-left flex justify-between items-center"
          >
            {prompt}
            <i className="fas fa-chevron-right opacity-30"></i>
          </button>
        ))}
      </div>
    </div>
  );
};

export default AIAssistant;
