
import React, { useState, useEffect, useRef } from 'react';
import { Site, Agent, AgentStatus } from '../types';
import ConfirmationModal from '../components/ConfirmationModal';

declare const L: any;

interface SitesProps {
  sites: Site[];
  setSites: React.Dispatch<React.SetStateAction<Site[]>>;
  agents: Agent[];
  // Added onMoveToTrash prop to satisfy App.tsx and enable proper trash bin functionality
  onMoveToTrash: (id: number) => void;
}

const Sites: React.FC<SitesProps> = ({ sites, setSites, agents, onMoveToTrash }) => {
  const [selectedSite, setSelectedSite] = useState<Site | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<Site>>({});
  const mapRef = useRef<any>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  
  // Confirmations
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<number | null>(null);
  const [showSaveConfirm, setShowSaveConfirm] = useState(false);

  const openEditModal = (site?: Site) => {
    if (site) {
      setFormData(site);
      setSelectedSite(site);
    } else {
      setFormData({
        nom: '',
        type: 'Bureaux',
        adresse: '',
        ville: '',
        statut: 'actif',
        superficie: 0,
        latitude: 48.8566,
        longitude: 2.3522
      });
      setSelectedSite(null);
    }
    setIsEditModalOpen(true);
  };

  const openDetails = (site: Site) => {
    setSelectedSite(site);
    setIsDetailsOpen(true);
  };

  const closeModals = () => {
    setIsEditModalOpen(false);
    setIsDetailsOpen(false);
    setSelectedSite(null);
  };

  const requestSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedSite) {
      setShowSaveConfirm(true);
    } else {
      confirmSave();
    }
  };

  const confirmSave = () => {
    if (selectedSite) {
      setSites(prev => prev.map(s => s.id === selectedSite.id ? { ...s, ...formData } as Site : s));
    } else {
      const newSite: Site = {
        ...formData as Site,
        id: sites.length > 0 ? Math.max(...sites.map(s => s.id)) + 1 : 1,
        agents: 0,
        alertes: 0,
        date_creation: new Date().toISOString().split('T')[0]
      };
      setSites(prev => [...prev, newSite]);
    }
    setShowSaveConfirm(false);
    closeModals();
  };

  const confirmDelete = () => {
    if (showDeleteConfirm) {
      // Fixed: Use onMoveToTrash prop passed from App.tsx instead of local setSites to ensure state consistency
      onMoveToTrash(showDeleteConfirm);
      setShowDeleteConfirm(null);
    }
  };

  // Initialize mini-map when details open
  useEffect(() => {
    if (isDetailsOpen && selectedSite && mapContainerRef.current) {
      setTimeout(() => {
        if (mapRef.current) mapRef.current.remove();
        
        const map = L.map(mapContainerRef.current, {
          center: [selectedSite.latitude, selectedSite.longitude],
          zoom: 15,
          zoomControl: false,
          attributionControl: false
        });

        L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png').addTo(map);
        
        const icon = L.divIcon({
          html: `<div class="w-8 h-8 bg-blue-600 rounded-full border-4 border-slate-900 flex items-center justify-center shadow-lg shadow-blue-500/50"><i class="fas fa-building text-white text-[10px]"></i></div>`,
          className: '',
          iconSize: [32, 32]
        });

        L.marker([selectedSite.latitude, selectedSite.longitude], { icon }).addTo(map);
        mapRef.current = map;
      }, 100);
    }
  }, [isDetailsOpen, selectedSite]);

  const getAgentsOnSite = (siteName: string) => {
    return agents.filter(a => a.site === siteName);
  };

  return (
    <div className="space-y-8 animate-fade-in relative pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-glow-blue uppercase">Sites & Infrastructures</h1>
          <p className="text-slate-400 mt-1">Supervision centralisée et gestion du patrimoine surveillé.</p>
        </div>
        <button 
          onClick={() => openEditModal()}
          className="bg-blue-600 hover:bg-blue-500 px-6 py-3 rounded-xl font-black uppercase text-xs tracking-widest transition-all shadow-xl shadow-blue-900/40 flex items-center justify-center gap-2"
        >
          <i className="fas fa-plus"></i> Nouveau Site
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {sites.map(site => (
          <div key={site.id} className="glass-panel rounded-[32px] border border-slate-800 overflow-hidden hover:border-blue-500/30 transition-all group shadow-2xl flex flex-col">
            <div className="h-48 relative overflow-hidden">
              <img 
                src={`https://picsum.photos/seed/site${site.id}/800/400`} 
                alt={site.nom} 
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-60 group-hover:opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 to-transparent"></div>
              <div className="absolute top-4 right-4 flex gap-2">
                <button 
                  onClick={(e) => { e.stopPropagation(); setShowDeleteConfirm(site.id); }}
                  className="w-8 h-8 rounded-lg bg-red-600/20 text-red-500 border border-red-500/30 flex items-center justify-center hover:bg-red-600 hover:text-white transition-all"
                >
                  <i className="fas fa-trash-can text-xs"></i>
                </button>
              </div>
              <div className="absolute bottom-4 left-6">
                <h3 className="text-xl font-black text-white">{site.nom}</h3>
                <p className="text-xs text-slate-300 font-medium opacity-80 flex items-center gap-1.5">
                  <i className="fas fa-location-dot text-blue-400"></i> {site.ville}
                </p>
              </div>
            </div>
            
            <div className="p-6 space-y-6 flex-1 flex flex-col">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="space-y-1">
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Agents</p>
                  <p className="text-xl font-black text-slate-100">{site.agents}</p>
                </div>
                <div className="space-y-1 border-x border-slate-800">
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Alertes</p>
                  <p className={`text-xl font-black ${site.alertes > 0 ? 'text-red-500 animate-pulse' : 'text-slate-100'}`}>
                    {site.alertes}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Surface</p>
                  <p className="text-sm font-black text-slate-100">{site.superficie} m²</p>
                </div>
              </div>

              <div className="flex gap-3 pt-2 mt-auto">
                <button 
                  onClick={() => openDetails(site)}
                  className="flex-1 bg-slate-900 border border-slate-800 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
                >
                  <i className="fas fa-eye text-blue-400"></i> Détails
                </button>
                <button 
                  onClick={() => openEditModal(site)}
                  className="w-12 h-12 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-center text-slate-400 hover:text-white transition-all"
                >
                  <i className="fas fa-pen-to-square"></i>
                </button>
              </div>
            </div>
          </div>
        ))}

        <button 
          onClick={() => openEditModal()}
          className="border-4 border-dashed border-slate-800 rounded-[32px] flex flex-col items-center justify-center p-8 gap-4 text-slate-600 hover:text-blue-500 hover:border-blue-500/30 transition-all group min-h-[400px]"
        >
          <div className="w-20 h-20 rounded-full border-4 border-dashed border-current flex items-center justify-center text-4xl group-hover:scale-110 transition-transform">
            <i className="fas fa-plus"></i>
          </div>
          <span className="font-black text-xs uppercase tracking-[0.3em]">Ajouter Nouveau Site</span>
        </button>
      </div>

      {/* Details & Map Modal */}
      {isDetailsOpen && selectedSite && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md" onClick={closeModals}></div>
          <div className="relative w-full max-w-5xl glass-panel rounded-[40px] border border-blue-500/30 shadow-2xl overflow-hidden animate-slide-up flex flex-col md:flex-row h-[90vh]">
            {/* ... Content of Details ... */}
            <div className="flex-1 p-8 overflow-y-auto custom-scrollbar flex flex-col">
              <div className="flex justify-between items-start mb-8">
                 <div>
                    <span className="text-[10px] font-black text-blue-400 uppercase tracking-[0.2em]">{selectedSite.type}</span>
                    <h2 className="text-3xl font-black text-white uppercase tracking-tight">{selectedSite.nom}</h2>
                    <p className="text-slate-400 text-xs mt-1 italic"><i className="fas fa-location-dot mr-2"></i>{selectedSite.adresse}, {selectedSite.ville}</p>
                 </div>
                 <button onClick={closeModals} className="w-10 h-10 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 hover:text-white"><i className="fas fa-times"></i></button>
              </div>
              
              <div className="grid grid-cols-3 gap-6 mb-10">
                 <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800 text-center">
                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Superficie</p>
                    <p className="text-xl font-black text-white">{selectedSite.superficie} m²</p>
                 </div>
                 <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800 text-center">
                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Mise en service</p>
                    <p className="text-xl font-black text-white">{new Date(selectedSite.date_creation).getFullYear()}</p>
                 </div>
                 <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800 text-center">
                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Niveau Risque</p>
                    <p className="text-xl font-black text-orange-500 uppercase">Alpha</p>
                 </div>
              </div>

              <div className="space-y-4 flex-1">
                 <h3 className="text-xs font-black text-slate-200 uppercase tracking-[0.2em] flex items-center gap-3">
                   <i className="fas fa-users-viewfinder text-blue-500"></i> Agents Disponibles sur site
                 </h3>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {getAgentsOnSite(selectedSite.nom).map(agent => (
                      <div key={agent.id} className="p-4 bg-slate-900/40 rounded-2xl border border-slate-800/50 flex items-center gap-3">
                         <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center font-black text-slate-400 border border-slate-700">
                           {agent.nom.charAt(0)}
                         </div>
                         <div className="flex-1 min-w-0">
                           <p className="text-xs font-black text-slate-100 truncate">{agent.prenom} {agent.nom}</p>
                           <p className="text-[10px] text-blue-400 font-bold">{agent.grade}</p>
                         </div>
                         <div className={`w-2 h-2 rounded-full ${agent.statut === AgentStatus.ACTIF ? 'bg-green-500 animate-pulse' : 'bg-slate-600'}`}></div>
                      </div>
                    ))}
                 </div>
              </div>
            </div>

            {/* Right Side Map... */}
            <div className="w-full md:w-[40%] bg-slate-900 relative">
               <div ref={mapContainerRef} className="w-full h-full grayscale-[0.5] brightness-[0.8] contrast-[1.2]"></div>
            </div>
          </div>
        </div>
      )}

      {/* Edit / New Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={closeModals}></div>
          <div className="relative w-full max-w-2xl glass-panel rounded-[40px] border border-blue-500/30 shadow-2xl overflow-hidden animate-slide-up">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-8 flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-black text-white uppercase tracking-tight">
                  {selectedSite ? 'Modifier le Site' : 'Enregistrer Nouveau Site'}
                </h2>
                <p className="text-blue-100/70 text-[10px] font-bold uppercase tracking-widest mt-1">Saisie des paramètres d'infrastructure</p>
              </div>
              <button onClick={closeModals} className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white"><i className="fas fa-times"></i></button>
            </div>

            <form onSubmit={requestSave} className="p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2 space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Nom du Site</label>
                  <input required type="text" value={formData.nom} onChange={(e) => setFormData({...formData, nom: e.target.value})} className="w-full bg-slate-900/50 border border-slate-800 rounded-2xl py-3 px-4 text-white font-bold focus:border-blue-500 transition-all outline-none" placeholder="QG Opérationnel Delta" />
                </div>
                
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Type de Site</label>
                  <select value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-3 px-4 text-white font-bold focus:border-blue-500 outline-none">
                    <option>Bureaux</option>
                    <option>Industriel</option>
                    <option>Logistique</option>
                    <option>Résidentiel</option>
                    <option>Événementiel</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Superficie (m²)</label>
                  <input required type="number" value={formData.superficie} onChange={(e) => setFormData({...formData, superficie: Number(e.target.value)})} className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-3 px-4 text-white font-bold outline-none" placeholder="5000" />
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Adresse Complète</label>
                  <input required type="text" value={formData.adresse} onChange={(e) => setFormData({...formData, adresse: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-3 px-4 text-white font-bold outline-none" placeholder="123 Rue de la Sécurité" />
                </div>
              </div>

              <div className="pt-6 flex gap-4">
                <button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-black uppercase text-xs tracking-[0.2em] py-4 rounded-2xl shadow-xl shadow-blue-900/40 transition-all">
                  {selectedSite ? 'Sauvegarder les modifications' : 'Confirmer l\'enregistrement'}
                </button>
                <button type="button" onClick={closeModals} className="px-8 py-4 bg-slate-800 text-slate-400 font-black uppercase text-xs tracking-widest rounded-2xl hover:bg-slate-700">Annuler</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Modals */}
      <ConfirmationModal 
        isOpen={showDeleteConfirm !== null}
        title="Désactivation Infrastructure"
        message="Voulez-vous vraiment supprimer ce site du réseau de surveillance ? Cette action entraînera le retrait de toutes les alertes et agents affectés."
        confirmLabel="Supprimer Définitivement"
        type="danger"
        onConfirm={confirmDelete}
        onCancel={() => setShowDeleteConfirm(null)}
      />

      <ConfirmationModal 
        isOpen={showSaveConfirm}
        title="Mise à Jour Site"
        message="Confirmez-vous les modifications de l'infrastructure ?"
        confirmLabel="Mettre à jour"
        type="warning"
        onConfirm={confirmSave}
        onCancel={() => setShowSaveConfirm(false)}
      />

      <style>{`
        .animate-slide-up {
          animation: slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        }
        @keyframes slideUp {
          from { transform: translateY(40px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default Sites;
