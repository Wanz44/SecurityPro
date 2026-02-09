
import React, { useState } from 'react';
import { Agent, AgentStatus, Site } from '../types';
import ConfirmationModal from '../components/ConfirmationModal';

interface AgentsProps {
  agents: Agent[];
  setAgents: React.Dispatch<React.SetStateAction<Agent[]>>;
  sites: Site[];
  onMoveToTrash: (id: number) => void;
}

const Agents: React.FC<AgentsProps> = ({ agents, setAgents, sites, onMoveToTrash }) => {
  const [filter, setFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAgent, setEditingAgent] = useState<Agent | null>(null);
  
  const [showTrashConfirm, setShowTrashConfirm] = useState<number | null>(null);
  const [showSaveConfirm, setShowSaveConfirm] = useState(false);

  const [formData, setFormData] = useState<Partial<Agent>>({
    nom: '',
    prenom: '',
    matricule: '',
    code: '',
    email: '',
    telephone: '',
    grade: 'Agent de sécurité',
    site: sites.length > 0 ? sites[0].nom : 'Non affecté',
    statut: AgentStatus.ACTIF
  });

  const filteredAgents = agents.filter(a => 
    a.nom.toLowerCase().includes(filter.toLowerCase()) || 
    a.prenom.toLowerCase().includes(filter.toLowerCase()) ||
    a.matricule.toLowerCase().includes(filter.toLowerCase()) ||
    a.code.toLowerCase().includes(filter.toLowerCase())
  );

  const openModal = (agent?: Agent) => {
    if (agent) {
      setEditingAgent(agent);
      setFormData(agent);
    } else {
      setEditingAgent(null);
      setFormData({ 
        nom: '', 
        prenom: '', 
        matricule: `AG${Math.floor(Math.random() * 900) + 100}`,
        code: `C-${Math.floor(Math.random() * 9000) + 1000}`,
        email: '', 
        telephone: '', 
        grade: 'Agent de sécurité', 
        site: sites.length > 0 ? sites[0].nom : 'Non affecté', 
        statut: AgentStatus.ACTIF 
      });
    }
    setIsModalOpen(true);
  };

  const confirmTrash = () => {
    if (showTrashConfirm) {
      onMoveToTrash(showTrashConfirm);
      setShowTrashConfirm(null);
    }
  };

  const confirmSave = () => {
    if (editingAgent) {
      setAgents(prev => prev.map(a => a.id === editingAgent.id ? { ...a, ...formData } as Agent : a));
    } else {
      const newId = agents.length > 0 ? Math.max(...agents.map(a => a.id)) + 1 : 1;
      const newAgent: Agent = {
        ...formData as Agent,
        id: newId,
        date_embauche: new Date().toISOString().split('T')[0],
        dernier_pointage: '--:--'
      };
      setAgents(prev => [newAgent, ...prev]);
    }
    setShowSaveConfirm(false);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-8 animate-fade-in relative pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-glow-blue uppercase">Personnel Opérationnel</h1>
          <p className="text-slate-400 mt-1">Registre centralisé des agents : Identification, État et Affectation.</p>
        </div>
        <button onClick={() => openModal()} className="bg-blue-600 hover:bg-blue-500 px-6 py-3 rounded-xl font-black uppercase text-xs tracking-widest transition-all shadow-xl shadow-blue-900/40 flex items-center justify-center gap-2">
          <i className="fas fa-user-plus"></i> Nouveau Recrutement
        </button>
      </div>

      <div className="glass-panel p-6 rounded-[32px] border border-slate-800 shadow-2xl">
        <div className="flex-1 relative group mb-6">
          <i className="fas fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-400"></i>
          <input 
            type="text" 
            placeholder="Rechercher par Nom, Matricule ou Code..." 
            value={filter} 
            onChange={(e) => setFilter(e.target.value)} 
            className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-3.5 pl-12 pr-4 text-sm font-medium focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50 transition-all outline-none" 
          />
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950/20">
          <table className="w-full text-left">
            <thead className="bg-slate-900/80 text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">
              <tr>
                <th className="px-6 py-4">Agent (Identité)</th>
                <th className="px-6 py-4">Identification</th>
                <th className="px-6 py-4">État de Service</th>
                <th className="px-6 py-4">Site Affecté</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {filteredAgents.map(agent => (
                <tr key={agent.id} className="hover:bg-slate-800/30 transition-all group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <div className="relative">
                        <div className="w-11 h-11 rounded-xl bg-slate-900 flex items-center justify-center font-black text-slate-500 border border-slate-800 group-hover:border-blue-500/50 transition-all uppercase shadow-inner">
                          {agent.nom.charAt(0)}{agent.prenom.charAt(0)}
                        </div>
                        <div className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-slate-950 shadow-sm ${
                          agent.statut === AgentStatus.ACTIF ? 'bg-green-500' : 
                          agent.statut === AgentStatus.CONGE ? 'bg-yellow-500' : 'bg-slate-600'
                        }`}></div>
                      </div>
                      <div>
                        <p className="text-sm font-black text-slate-100 uppercase tracking-tight">{agent.prenom} {agent.nom}</p>
                        <p className="text-[10px] text-slate-500 font-bold uppercase">{agent.grade}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1.5">
                       <span className="text-[10px] font-black bg-blue-600/10 px-2 py-0.5 rounded border border-blue-500/20 text-blue-400 w-fit">
                         ID: {agent.matricule}
                       </span>
                       <span className="text-[10px] font-mono font-bold bg-slate-900 px-2 py-0.5 rounded border border-slate-800 text-slate-400 w-fit">
                         CODE: {agent.code}
                       </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                      agent.statut === AgentStatus.ACTIF ? 'bg-green-500/10 text-green-500 border-green-500/20' : 
                      agent.statut === AgentStatus.CONGE ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' : 
                      'bg-slate-800/50 text-slate-500 border-slate-700'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${agent.statut === AgentStatus.ACTIF ? 'bg-green-500 animate-pulse' : agent.statut === AgentStatus.CONGE ? 'bg-yellow-500' : 'bg-slate-600'}`}></span>
                      {agent.statut}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 group/site">
                      <div className="w-7 h-7 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center group-hover/site:text-blue-400 transition-colors">
                        <i className="fas fa-location-dot text-[10px]"></i>
                      </div>
                      <span className="text-xs font-black text-slate-300 group-hover/site:text-white transition-colors uppercase">{agent.site}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center gap-2">
                      <button onClick={() => openModal(agent)} className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 hover:text-blue-400 hover:border-blue-500/50 shadow-lg transition-all"><i className="fas fa-user-pen text-xs"></i></button>
                      <button onClick={() => setShowTrashConfirm(agent.id)} className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 hover:text-orange-400 hover:border-orange-500/50 shadow-lg transition-all"><i className="fas fa-trash-arrow-up text-xs"></i></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Profile / Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md" onClick={() => setIsModalOpen(false)}></div>
          <div className="relative w-full max-w-2xl glass-panel rounded-[40px] border border-blue-500/30 shadow-2xl overflow-hidden animate-slide-up">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-8 flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-black text-white uppercase tracking-tight">{editingAgent ? 'Modifier Profil' : 'Recrutement Agent'}</h2>
                <p className="text-blue-100/70 text-[10px] font-bold uppercase tracking-widest mt-1">Saisie des informations d'identification</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-all"><i className="fas fa-times"></i></button>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); confirmSave(); }} className="p-8 space-y-6 overflow-y-auto max-h-[70vh] custom-scrollbar">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Prénom</label>
                  <input required value={formData.prenom} onChange={e => setFormData({...formData, prenom: e.target.value})} className="w-full bg-slate-900 border border-slate-800 p-3.5 rounded-2xl text-white font-bold outline-none focus:border-blue-500 transition-all" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Nom</label>
                  <input required value={formData.nom} onChange={e => setFormData({...formData, nom: e.target.value})} className="w-full bg-slate-900 border border-slate-800 p-3.5 rounded-2xl text-white font-bold outline-none focus:border-blue-500 transition-all" />
                </div>
                
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-blue-500 uppercase tracking-widest ml-1">Matricule Service</label>
                  <input required value={formData.matricule} onChange={e => setFormData({...formData, matricule: e.target.value})} className="w-full bg-blue-500/5 border border-blue-500/30 p-3.5 rounded-2xl text-blue-400 font-black outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Numéro Code Interne</label>
                  <input required value={formData.code} onChange={e => setFormData({...formData, code: e.target.value})} className="w-full bg-slate-900 border border-slate-800 p-3.5 rounded-2xl text-slate-300 font-mono font-bold outline-none" />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Site Affecté</label>
                  <select 
                    value={formData.site} 
                    onChange={e => setFormData({...formData, site: e.target.value})} 
                    className="w-full bg-slate-900 border border-slate-800 p-3.5 rounded-2xl text-white font-bold outline-none appearance-none"
                  >
                    {sites.map(s => <option key={s.id} value={s.nom}>{s.nom}</option>)}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">État Opérationnel</label>
                  <select 
                    value={formData.statut} 
                    onChange={e => setFormData({...formData, statut: e.target.value as AgentStatus})} 
                    className="w-full bg-slate-900 border border-slate-800 p-3.5 rounded-2xl text-white font-bold outline-none appearance-none"
                  >
                    {Object.values(AgentStatus).map(s => <option key={s} value={s}>{s.toUpperCase()}</option>)}
                  </select>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-800 flex gap-4">
                <button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-black uppercase text-xs tracking-[0.2em] py-4 rounded-2xl shadow-xl shadow-blue-900/40 transition-all">
                  {editingAgent ? 'Sauvegarder les modifications' : 'Confirmer le recrutement'}
                </button>
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-8 py-4 bg-slate-800 text-slate-400 font-black uppercase text-xs tracking-widest rounded-2xl hover:bg-slate-700 transition-all">
                  Annuler
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmationModal 
        isOpen={showTrashConfirm !== null}
        title="Mise à la Corbeille"
        message="Voulez-vous déplacer cet agent vers la corbeille ? Il sera retiré des plannings actifs."
        confirmLabel="Confirmer"
        type="warning"
        onConfirm={confirmTrash}
        onCancel={() => setShowTrashConfirm(null)}
      />

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 10px; }
        .animate-slide-up { animation: slideUp 0.3s cubic-bezier(0, 0, 0.2, 1); }
        @keyframes slideUp { from { transform: translateY(30px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
      `}</style>
    </div>
  );
};

export default Agents;
