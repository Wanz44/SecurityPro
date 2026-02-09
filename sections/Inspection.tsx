
import React, { useState, useMemo } from 'react';
import { Agent, Site, AgentStatus, InspectionRecord, InspectionStatus } from '../types';

interface InspectionProps {
  agents: Agent[];
  sites: Site[];
}

const INFRACTION_TYPES = [
  "Uniforme non conforme",
  "Retard au poste",
  "Consigne non respectée",
  "Matériel manquant/défectueux",
  "Poste abandonné",
  "Somnolence en service"
];

const Inspection: React.FC<InspectionProps> = ({ agents, sites }) => {
  const [activeTab, setActiveTab] = useState<'live' | 'history'>('live');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSiteId, setSelectedSiteId] = useState<number | 'all'>('all');
  
  // Inspection State
  const [inspectingAgent, setInspectingAgent] = useState<Agent | null>(null);
  const [currentStatus, setCurrentStatus] = useState<InspectionStatus>('conforme');
  const [selectedInfractions, setSelectedInfractions] = useState<string[]>([]);
  const [inspectionNotes, setInspectionNotes] = useState('');
  
  // Mock History
  const [history, setHistory] = useState<InspectionRecord[]>([
    { id: 1, agentId: 5, agentName: "Sophie Bernard", siteName: "Site Principal", date: "2024-05-15 14:30", inspecteur: "Admin", status: "conforme", infractions: [], notes: "Tout est en ordre." },
    { id: 2, agentId: 12, agentName: "Pierre Martin", siteName: "Entrepôt A", date: "2024-05-15 10:15", inspecteur: "Admin", status: "infraction", infractions: ["Uniforme non conforme"], notes: "Badge manquant." }
  ]);

  const filteredSites = useMemo(() => {
    if (selectedSiteId === 'all') return sites;
    return sites.filter(s => s.id === selectedSiteId);
  }, [sites, selectedSiteId]);

  const getAgentsForSite = (siteName: string) => {
    return agents.filter(a => 
      a.site === siteName && 
      (a.nom.toLowerCase().includes(searchTerm.toLowerCase()) || 
       a.prenom.toLowerCase().includes(searchTerm.toLowerCase()) ||
       a.matricule.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  };

  // Génération d'un code nom court (Ex: J. DUPONT)
  const getAgentNomCode = (agent: Agent) => {
    return `${agent.prenom.charAt(0)}. ${agent.nom.toUpperCase()}`;
  };

  const handleToggleInfraction = (type: string) => {
    setSelectedInfractions(prev => 
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  const saveInspection = () => {
    if (!inspectingAgent) return;

    const newRecord: InspectionRecord = {
      id: Date.now(),
      agentId: inspectingAgent.id,
      agentName: getAgentNomCode(inspectingAgent),
      siteName: inspectingAgent.site,
      date: new Date().toLocaleString('fr-FR'),
      inspecteur: "Admin Principal",
      status: currentStatus,
      infractions: currentStatus === 'infraction' ? selectedInfractions : [],
      notes: inspectionNotes
    };

    setHistory([newRecord, ...history]);
    setInspectingAgent(null);
    setInspectionNotes('');
    setSelectedInfractions([]);
    setCurrentStatus('conforme');
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-glow-blue uppercase">Inspection Opérationnelle</h1>
          <p className="text-slate-400 mt-1">Audit de conformité et suivi des infractions sur site.</p>
        </div>
        
        <div className="flex bg-slate-900 p-1 rounded-2xl border border-slate-800 shadow-xl">
          <button 
            onClick={() => setActiveTab('live')}
            className={`px-6 py-2 rounded-xl text-xs font-black uppercase transition-all flex items-center gap-2 ${activeTab === 'live' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <i className="fas fa-clipboard-check"></i> En Direct
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`px-6 py-2 rounded-xl text-xs font-black uppercase transition-all flex items-center gap-2 ${activeTab === 'history' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <i className="fas fa-history"></i> Historique
          </button>
        </div>
      </div>

      {activeTab === 'live' ? (
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 items-start">
          {/* Main Inspection List */}
          <div className="xl:col-span-3 glass-panel p-6 rounded-[32px] border border-slate-800 shadow-2xl space-y-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative group">
                <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-400"></i>
                <input 
                  type="text" 
                  placeholder="Cible de recherche (Nom, Matricule, Code)..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-3.5 pl-12 pr-4 focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50 transition-all text-sm"
                />
              </div>
              <select 
                value={selectedSiteId}
                onChange={(e) => setSelectedSiteId(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                className="bg-slate-950 border border-slate-800 rounded-2xl px-6 py-3.5 focus:outline-none focus:border-blue-500/50 text-slate-400 font-black text-xs uppercase"
              >
                <option value="all">Filtre: Tous les Sites</option>
                {sites.map(s => <option key={s.id} value={s.id}>{s.nom}</option>)}
              </select>
            </div>

            <div className="space-y-8 h-[600px] overflow-y-auto pr-2 custom-scrollbar">
              {filteredSites.map(site => {
                const siteAgents = getAgentsForSite(site.nom);
                if (searchTerm && siteAgents.length === 0) return null;

                return (
                  <div key={site.id} className="space-y-4">
                    <div className="flex items-center gap-4 bg-slate-900/30 p-3 rounded-2xl border border-slate-800/50">
                      <div className="w-10 h-10 rounded-xl bg-blue-600/10 flex items-center justify-center text-blue-400">
                        <i className="fas fa-building-shield"></i>
                      </div>
                      <div>
                        <h3 className="font-black text-slate-100 uppercase tracking-widest text-xs">{site.nom}</h3>
                        <p className="text-[10px] text-slate-500 font-bold uppercase">{siteAgents.length} Agents déployés</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {siteAgents.map(agent => (
                        <div 
                          key={agent.id} 
                          onClick={() => setInspectingAgent(agent)}
                          className={`glass-panel p-4 rounded-2xl border transition-all group relative cursor-pointer ${
                            inspectingAgent?.id === agent.id ? 'border-blue-500 bg-blue-600/5 ring-1 ring-blue-500/20' : 'border-slate-800 hover:border-slate-700 bg-slate-950/20'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className="relative">
                              <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-[10px] font-black text-slate-400 border border-slate-800 group-hover:border-blue-500/50 transition-all uppercase">
                                {agent.matricule.slice(-3)}
                              </div>
                              <div className={`absolute -bottom-1 -right-1 w-2.5 h-2.5 rounded-full border-2 border-slate-950 ${
                                agent.statut === AgentStatus.ACTIF ? 'bg-green-500' : 'bg-slate-500'
                              }`}></div>
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="font-bold text-slate-100 truncate text-xs">{getAgentNomCode(agent)}</h4>
                              <p className="text-[9px] text-blue-400 font-black uppercase tracking-widest">ID: {agent.matricule}</p>
                            </div>
                          </div>
                          
                          <div className="mt-3 pt-3 border-t border-slate-800/50 flex justify-between items-center">
                            <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">Service</span>
                            <span className="text-[9px] font-bold text-slate-200">{agent.dernier_pointage}</span>
                          </div>

                          <div className={`absolute inset-0 bg-blue-600/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-2xl ${inspectingAgent?.id === agent.id ? 'opacity-100' : ''}`}>
                             <span className="bg-blue-600 text-white text-[10px] font-black px-4 py-1.5 rounded-full uppercase shadow-lg shadow-blue-900/40">Inspecter</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Inspection Tooltip / Sidebar Form */}
          <div className="xl:col-span-1 space-y-6 sticky top-0">
            {inspectingAgent ? (
              <div className="glass-panel p-6 rounded-[32px] border border-blue-500/30 bg-blue-600/5 shadow-2xl animate-slide-up">
                 <div className="text-center mb-6">
                    <div className="w-16 h-16 rounded-2xl bg-blue-600 mx-auto flex items-center justify-center text-xl font-black text-white shadow-xl shadow-blue-900/40 mb-3">
                      {inspectingAgent.matricule.slice(-3)}
                    </div>
                    <h3 className="font-black text-white text-lg">{getAgentNomCode(inspectingAgent)}</h3>
                    <p className="text-blue-400 text-[10px] font-black uppercase tracking-[0.2em]">MATRICULE: {inspectingAgent.matricule}</p>
                 </div>

                 <div className="space-y-6">
                    <div className="space-y-2">
                       <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">État de conformité</label>
                       <div className="grid grid-cols-3 gap-2">
                          {[
                            { id: 'conforme', icon: 'fa-check', color: 'text-green-500', bg: 'bg-green-500/10', border: 'border-green-500/20' },
                            { id: 'alerte', icon: 'fa-exclamation', color: 'text-orange-500', bg: 'bg-orange-500/10', border: 'border-orange-500/20' },
                            { id: 'infraction', icon: 'fa-triangle-exclamation', color: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/20' }
                          ].map(opt => (
                            <button
                              key={opt.id}
                              onClick={() => setCurrentStatus(opt.id as InspectionStatus)}
                              className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border transition-all ${
                                currentStatus === opt.id ? `bg-slate-900 border-white/40 ring-2 ring-blue-500/20` : `${opt.bg} ${opt.border} opacity-50`
                              }`}
                            >
                               <i className={`fas ${opt.icon} ${opt.color} text-sm`}></i>
                               <span className="text-[8px] font-black uppercase text-slate-300">{opt.id}</span>
                            </button>
                          ))}
                       </div>
                    </div>

                    {currentStatus === 'infraction' && (
                       <div className="space-y-2 animate-fade-in">
                          <label className="text-[9px] font-black text-red-400 uppercase tracking-widest">Type d'infraction(s)</label>
                          <div className="space-y-1.5 max-h-[150px] overflow-y-auto pr-2 custom-scrollbar">
                             {INFRACTION_TYPES.map(inf => (
                               <button
                                 key={inf}
                                 onClick={() => handleToggleInfraction(inf)}
                                 className={`w-full text-left px-3 py-2 rounded-lg text-[9px] font-bold border transition-all ${
                                   selectedInfractions.includes(inf) ? 'bg-red-500/20 border-red-500 text-red-300' : 'bg-slate-900 border-slate-800 text-slate-500'
                                 }`}
                               >
                                 <i className={`fas ${selectedInfractions.includes(inf) ? 'fa-square-check' : 'fa-square'} mr-2`}></i>
                                 {inf}
                               </button>
                             ))}
                          </div>
                       </div>
                    )}

                    <div className="space-y-2">
                       <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Notes & Observations</label>
                       <textarea 
                         value={inspectionNotes}
                         onChange={(e) => setInspectionNotes(e.target.value)}
                         placeholder="Détails de l'inspection..."
                         className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 h-24 focus:border-blue-500/50 transition-all resize-none"
                       />
                    </div>

                    <div className="pt-4 flex gap-2">
                       <button 
                         onClick={saveInspection}
                         className="flex-1 bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-black uppercase py-3 rounded-xl shadow-lg shadow-blue-900/40 transition-all"
                       >
                         Valider Rapport
                       </button>
                       <button 
                         onClick={() => setInspectingAgent(null)}
                         className="px-4 py-3 bg-slate-800 text-slate-400 rounded-xl hover:text-white transition-all"
                       >
                         <i className="fas fa-times"></i>
                       </button>
                    </div>
                 </div>
              </div>
            ) : (
              <div className="glass-panel p-8 rounded-[32px] border border-dashed border-slate-800 text-center space-y-4">
                 <div className="w-16 h-16 rounded-full border-4 border-dashed border-slate-800 flex items-center justify-center text-slate-800 mx-auto">
                    <i className="fas fa-fingerprint text-2xl"></i>
                 </div>
                 <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-relaxed">
                    Sélectionnez un agent pour débuter l'inspection
                 </p>
              </div>
            )}

            <div className="glass-panel p-6 rounded-[32px] border border-slate-800 bg-gradient-to-br from-slate-900 to-slate-950">
               <h4 className="font-black text-white text-[10px] uppercase tracking-widest mb-4 flex items-center gap-2">
                  <i className="fas fa-chart-line text-blue-400"></i> Stats du Jour
               </h4>
               <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                     <p className="text-[8px] text-slate-500 font-black uppercase mb-1">Auditées</p>
                     <p className="text-sm font-black text-white">14</p>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                     <p className="text-[8px] text-slate-500 font-black uppercase mb-1">Infractions</p>
                     <p className="text-sm font-black text-red-500">2</p>
                  </div>
               </div>
            </div>
          </div>
        </div>
      ) : (
        /* History View */
        <div className="glass-panel p-6 rounded-[40px] border border-slate-800 shadow-2xl space-y-6">
           <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-black text-white uppercase tracking-wider">Archive des Inspections</h2>
              <button className="bg-slate-900 border border-slate-800 px-4 py-2 rounded-xl text-[10px] font-black text-slate-400 hover:text-white transition-all">
                 <i className="fas fa-download mr-2"></i> Télécharger CSV
              </button>
           </div>

           <div className="overflow-x-auto rounded-3xl border border-slate-800">
              <table className="w-full text-left">
                 <thead className="bg-slate-900 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">
                    <tr>
                       <th className="px-6 py-4">Date & Heure</th>
                       <th className="px-6 py-4">Agent (Code)</th>
                       <th className="px-6 py-4">Site</th>
                       <th className="px-6 py-4">Inspecteur</th>
                       <th className="px-6 py-4">Résultat</th>
                       <th className="px-6 py-4">Détails</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-800">
                    {history.map(record => (
                      <tr key={record.id} className="hover:bg-slate-800/30 transition-colors group">
                        <td className="px-6 py-4 text-xs font-bold text-slate-400">{record.date}</td>
                        <td className="px-6 py-4">
                           <p className="text-xs font-black text-slate-100">{record.agentName}</p>
                           <p className="text-[9px] text-slate-500 font-bold">ID: {record.agentId}</p>
                        </td>
                        <td className="px-6 py-4 text-xs text-slate-500 font-medium">{record.siteName}</td>
                        <td className="px-6 py-4 text-xs text-blue-400 font-bold tracking-tight">{record.inspecteur}</td>
                        <td className="px-6 py-4">
                           <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                             record.status === 'conforme' ? 'bg-green-500/10 text-green-500 border-green-500/20' :
                             record.status === 'alerte' ? 'bg-orange-500/10 text-orange-500 border-orange-500/20' :
                             'bg-red-500/10 text-red-500 border-red-500/20'
                           }`}>
                             {record.status}
                           </span>
                        </td>
                        <td className="px-6 py-4">
                           <button className="text-[10px] font-black text-slate-500 hover:text-white uppercase tracking-tighter flex items-center gap-2 group-hover:translate-x-1 transition-transform">
                              Voir Notes <i className="fas fa-arrow-right-long text-blue-500"></i>
                           </button>
                        </td>
                      </tr>
                    ))}
                 </tbody>
              </table>
           </div>
        </div>
      )}

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #334155;
          border-radius: 10px;
        }
        .animate-slide-up {
          animation: slideUp 0.4s ease-out;
        }
        @keyframes slideUp {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default Inspection;
