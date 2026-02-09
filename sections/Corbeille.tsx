
import React from 'react';
import { Agent, Site, BoitierAlerte, Engin } from '../types';
import ConfirmationModal from '../components/ConfirmationModal';

interface CorbeilleProps {
  deletedAgents: Agent[];
  setDeletedAgents: React.Dispatch<React.SetStateAction<Agent[]>>;
  deletedSites: Site[];
  setDeletedSites: React.Dispatch<React.SetStateAction<Site[]>>;
  deletedBoitiers: BoitierAlerte[];
  setDeletedBoitiers: React.Dispatch<React.SetStateAction<BoitierAlerte[]>>;
  deletedEngins: Engin[];
  setDeletedEngins: React.Dispatch<React.SetStateAction<Engin[]>>;
  onRestoreAgent: (agent: Agent) => void;
  onRestoreSite: (site: Site) => void;
  onRestoreEngin: (engin: Engin) => void;
}

type TrashTab = 'agents' | 'sites' | 'boitiers' | 'flotte';

const Corbeille: React.FC<CorbeilleProps> = ({ 
  deletedAgents, setDeletedAgents,
  deletedSites, setDeletedSites,
  deletedBoitiers, setDeletedBoitiers,
  deletedEngins, setDeletedEngins,
  onRestoreAgent, onRestoreSite, onRestoreEngin
}) => {
  const [activeTab, setActiveTab] = React.useState<TrashTab>('agents');
  const [confirmDelete, setConfirmDelete] = React.useState<{ id: number, type: TrashTab } | null>(null);

  const handlePermanentDelete = () => {
    if (!confirmDelete) return;
    const { id, type } = confirmDelete;
    if (type === 'agents') setDeletedAgents(prev => prev.filter(a => a.id !== id));
    else if (type === 'sites') setDeletedSites(prev => prev.filter(s => s.id !== id));
    else if (type === 'boitiers') setDeletedBoitiers(prev => prev.filter(b => b.id !== id));
    else if (type === 'flotte') setDeletedEngins(prev => prev.filter(e => e.id !== id));
    setConfirmDelete(null);
  };

  const renderTabContent = () => {
    switch(activeTab) {
      case 'agents':
        return (
          <div className="space-y-4">
            {deletedAgents.length === 0 ? <EmptyTrash msg="Aucun agent archivé." /> : deletedAgents.map(agent => (
              <TrashItem key={agent.id} title={`${agent.prenom} ${agent.nom}`} subText={`${agent.matricule} • ${agent.site}`} onRestore={() => onRestoreAgent(agent)} onDelete={() => setConfirmDelete({ id: agent.id, type: 'agents' })} />
            ))}
          </div>
        );
      case 'sites':
        return (
          <div className="space-y-4">
            {deletedSites.length === 0 ? <EmptyTrash msg="Aucun site archivé." /> : deletedSites.map(site => (
              <TrashItem key={site.id} title={site.nom} subText={`${site.ville} • ${site.type}`} onRestore={() => onRestoreSite(site)} onDelete={() => setConfirmDelete({ id: site.id, type: 'sites' })} />
            ))}
          </div>
        );
      case 'flotte':
        return (
          <div className="space-y-4">
            {deletedEngins.length === 0 ? <EmptyTrash msg="Aucun engin archivé." /> : deletedEngins.map(engin => (
              <TrashItem key={engin.id} title={engin.nom} subText={`${engin.matricule} • ${engin.site_affecte}`} onRestore={() => onRestoreEngin(engin)} onDelete={() => setConfirmDelete({ id: engin.id, type: 'flotte' })} />
            ))}
          </div>
        );
      default: return <EmptyTrash msg="Bientôt disponible." />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-glow-blue uppercase">Corbeille Système</h1>
          <p className="text-slate-400 mt-1 font-medium">Gestion des archives et suppression définitive (Kinshasa Cloud).</p>
        </div>
      </div>

      <div className="flex gap-2 bg-slate-900 p-1.5 rounded-2xl border border-slate-800 shadow-xl overflow-x-auto">
        {[
          { id: 'agents', label: 'Agents', icon: 'fa-users', count: deletedAgents.length },
          { id: 'sites', label: 'Sites', icon: 'fa-building', count: deletedSites.length },
          { id: 'flotte', label: 'Flotte', icon: 'fa-truck-monster', count: deletedEngins.length },
        ].map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id as TrashTab)} className={`flex-1 min-w-[120px] flex items-center justify-center gap-3 px-4 py-3 rounded-xl transition-all font-black uppercase text-[10px] tracking-widest border ${activeTab === tab.id ? 'bg-blue-600 text-white border-blue-500 shadow-lg' : 'bg-transparent text-slate-500 border-transparent hover:text-slate-300'}`}>
            <i className={`fas ${tab.icon}`}></i> {tab.label} {tab.count > 0 && <span className="bg-white/20 px-1.5 py-0.5 rounded text-[8px]">{tab.count}</span>}
          </button>
        ))}
      </div>

      <div className="glass-panel p-8 rounded-[40px] border border-slate-800 min-h-[400px]">
        {renderTabContent()}
      </div>

      <ConfirmationModal 
        isOpen={confirmDelete !== null}
        title="Destruction Définitive"
        message="Attention : Cette action effacera définitivement l'objet des registres de Kinshasa. Aucune récupération possible."
        confirmLabel="Détruire"
        type="danger"
        onConfirm={handlePermanentDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
};

// Fix: Changed to React.FC to handle key prop correctly
const EmptyTrash: React.FC<{ msg: string }> = ({ msg }) => (
  <div className="py-20 text-center opacity-40">
    <i className="fas fa-trash-can text-4xl mb-4"></i>
    <p className="font-bold text-sm uppercase tracking-widest">{msg}</p>
  </div>
);

// Fix: Changed to React.FC to handle key prop correctly
const TrashItem: React.FC<{ title: string, subText: string, onRestore: () => void, onDelete: () => void }> = ({ title, subText, onRestore, onDelete }) => (
  <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex items-center justify-between group hover:border-blue-500/20 transition-all">
    <div className="flex items-center gap-4">
      <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center font-black text-slate-600 border border-slate-800">{title.charAt(0)}</div>
      <div>
        <p className="text-sm font-black text-slate-300">{title}</p>
        <p className="text-[10px] text-slate-500 font-bold uppercase">{subText}</p>
      </div>
    </div>
    <div className="flex gap-2">
      <button onClick={onRestore} className="px-4 py-2 bg-blue-600/10 text-blue-400 rounded-xl text-[9px] font-black uppercase hover:bg-blue-600 hover:text-white transition-all">Restaurer</button>
      <button onClick={onDelete} className="w-10 h-10 bg-red-600/10 text-red-500 rounded-xl hover:bg-red-600 hover:text-white transition-all flex items-center justify-center"><i className="fas fa-trash"></i></button>
    </div>
  </div>
);

export default Corbeille;
