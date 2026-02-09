
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { BoitierAlerte, BoitierStatus, Agent, Site } from '../types';

declare const L: any;

interface PanicButtonsProps {
  boitiers: BoitierAlerte[];
  setBoitiers: React.Dispatch<React.SetStateAction<BoitierAlerte[]>>;
  agents: Agent[];
  sites: Site[];
}

const PanicButtons: React.FC<PanicButtonsProps> = ({ boitiers, setBoitiers, agents, sites }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [siteFilter, setSiteFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<{ [key: number]: any }>({});

  const [formData, setFormData] = useState<Partial<BoitierAlerte>>({
    nom: '',
    imei: '',
    siteAffecte: sites[0]?.nom || '',
    batterie: 100,
    signal: 100,
    status: BoitierStatus.ONLINE,
    latitude: 48.8566,
    longitude: 2.3522
  });

  // Effect to sync default site selection when sites data arrives
  useEffect(() => {
    if (sites.length > 0 && !formData.siteAffecte) {
      setFormData(prev => ({ ...prev, siteAffecte: sites[0].nom }));
    }
  }, [sites]);

  const filteredBoitiers = useMemo(() => {
    return siteFilter === 'all' 
      ? boitiers 
      : boitiers.filter(b => b.siteAffecte === siteFilter);
  }, [boitiers, siteFilter]);

  // Map Initialization
  useEffect(() => {
    if (viewMode === 'map' && mapContainerRef.current && !mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [48.8584, 2.32],
        zoom: 6,
        zoomControl: false,
        attributionControl: false
      });

      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png').addTo(map);
      mapInstanceRef.current = map;
    }

    if (viewMode === 'map' && mapInstanceRef.current) {
      // Clear existing markers
      Object.values(markersRef.current).forEach((m: any) => m.remove());
      markersRef.current = {};

      filteredBoitiers.forEach(boitier => {
        const isAlert = boitier.status === BoitierStatus.ALERT;
        const iconHtml = `
          <div class="relative flex items-center justify-center pointer-events-auto">
            ${isAlert ? '<div class="absolute inset-0 w-10 h-10 -top-1 -left-1 rounded-full bg-red-600 opacity-40 animate-ping"></div>' : ''}
            <div class="relative w-8 h-8 rounded-xl border-2 bg-slate-950 flex items-center justify-center transition-all ${
              isAlert ? 'border-red-500 text-red-500 shadow-[0_0_15px_red]' : 'border-blue-500/50 text-blue-400'
            }">
              <i class="fas fa-pager text-[10px]"></i>
            </div>
          </div>
        `;

        const customIcon = L.divIcon({
          html: iconHtml,
          className: 'custom-div-icon',
          iconSize: [32, 32],
          iconAnchor: [16, 16]
        });

        const agentName = getAgentName(boitier.agentId);
        const marker = L.marker([boitier.latitude, boitier.longitude], { icon: customIcon }).addTo(mapInstanceRef.current);
        marker.bindPopup(`
          <div class="p-3 bg-slate-900 text-white rounded-xl border border-slate-800 min-w-[150px]">
            <p class="font-black uppercase text-[10px] tracking-widest text-blue-400 mb-1">${boitier.nom}</p>
            <p class="text-[9px] font-bold text-slate-400 uppercase mb-2">IMEI: ${boitier.imei}</p>
            <div class="space-y-1">
              <p class="text-[10px]"><i class="fas fa-user-shield mr-2 text-slate-500"></i>${agentName}</p>
              <p class="text-[10px]"><i class="fas fa-building mr-2 text-slate-500"></i>${boitier.siteAffecte}</p>
            </div>
          </div>
        `);
        markersRef.current[boitier.id] = marker;
      });

      if (filteredBoitiers.length > 0) {
        const group = L.featureGroup(Object.values(markersRef.current));
        mapInstanceRef.current.fitBounds(group.getBounds().pad(0.1));
      }
    }

    return () => {
      if (viewMode !== 'map' && mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [viewMode, filteredBoitiers]);

  const handleAddBoitier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nom || !formData.imei || !formData.siteAffecte) return;

    const newBoitier: BoitierAlerte = {
      ...formData as BoitierAlerte,
      id: boitiers.length > 0 ? Math.max(...boitiers.map(b => b.id)) + 1 : 1,
      derniere_com: 'Enregistré à l\'instant'
    };
    setBoitiers(prev => [...prev, newBoitier]);
    setIsModalOpen(false);
    // Reset partial form
    setFormData(prev => ({
      ...prev,
      nom: '',
      imei: '',
      status: BoitierStatus.ONLINE
    }));
  };

  const getStatusColor = (status: BoitierStatus) => {
    switch (status) {
      case BoitierStatus.ONLINE: return 'text-green-500 border-green-500/20 bg-green-500/10';
      case BoitierStatus.OFFLINE: return 'text-slate-500 border-slate-700 bg-slate-900';
      case BoitierStatus.LOW_BATTERY: return 'text-orange-500 border-orange-500/20 bg-orange-500/10';
      case BoitierStatus.ALERT: return 'text-red-500 border-red-500/20 bg-red-500/10 animate-pulse';
      default: return 'text-slate-500';
    }
  };

  const getAgentName = (id?: number) => {
    if (!id) return 'Poste libre';
    const agent = agents.find(a => a.id === id);
    return agent ? `${agent.prenom.charAt(0)}. ${agent.nom.toUpperCase()}` : 'Inconnu';
  };

  return (
    <div className="space-y-8 animate-fade-in pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-glow-blue uppercase">Centre DATI & SOS</h1>
          <p className="text-slate-400 mt-1">Localisation temps réel et supervision des terminaux d'alerte.</p>
        </div>
        <div className="flex flex-wrap gap-3">
           <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800 shadow-xl">
              <button 
                onClick={() => setViewMode('grid')}
                className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase transition-all flex items-center gap-2 ${viewMode === 'grid' ? 'bg-blue-600 text-white' : 'text-slate-500'}`}
              >
                <i className="fas fa-th-large"></i> Grille
              </button>
              <button 
                onClick={() => setViewMode('map')}
                className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase transition-all flex items-center gap-2 ${viewMode === 'map' ? 'bg-blue-600 text-white' : 'text-slate-500'}`}
              >
                <i className="fas fa-map-location-dot"></i> Carte
              </button>
           </div>
           <button 
             onClick={() => setIsModalOpen(true)}
             className="bg-blue-600 hover:bg-blue-500 px-6 py-3 rounded-xl font-black uppercase text-xs tracking-widest transition-all shadow-xl shadow-blue-900/40 flex items-center justify-center gap-2"
           >
             <i className="fas fa-plus"></i> Nouveau Boitier
           </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
         <div className="flex-1 relative group">
            <i className="fas fa-filter absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-400"></i>
            <select 
              value={siteFilter}
              onChange={(e) => setSiteFilter(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-3.5 pl-12 pr-4 text-xs font-black uppercase tracking-widest focus:ring-2 focus:ring-blue-500/30 outline-none appearance-none"
            >
               <option value="all">Tous les sites opérationnels</option>
               {sites.map(s => <option key={s.id} value={s.nom}>{s.nom}</option>)}
            </select>
         </div>
      </div>

      {viewMode === 'map' ? (
        <div className="h-[600px] glass-panel rounded-[40px] border border-slate-800 overflow-hidden shadow-2xl relative">
           <div ref={mapContainerRef} className="w-full h-full z-0"></div>
           <div className="absolute top-6 left-6 z-[1000] p-4 bg-slate-950/80 backdrop-blur-md rounded-2xl border border-white/10 shadow-2xl pointer-events-none">
              <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Visualisation Active</p>
              <p className="text-xs font-bold text-white">{filteredBoitiers.length} terminaux localisés</p>
           </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {filteredBoitiers.map(boitier => (
            <div key={boitier.id} className={`glass-panel rounded-[32px] border p-6 transition-all hover:translate-y-[-4px] group ${boitier.status === BoitierStatus.ALERT ? 'border-red-500/50 bg-red-500/5 shadow-[0_0_20px_rgba(239,68,68,0.2)]' : 'border-slate-800 hover:border-blue-500/30'}`}>
              <div className="flex justify-between items-start mb-6">
                 <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-lg ${getStatusColor(boitier.status)}`}>
                      <i className="fas fa-pager"></i>
                    </div>
                    <div>
                      <h4 className="font-black text-white text-sm uppercase">{boitier.nom}</h4>
                      <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">IMEI: {boitier.imei}</p>
                    </div>
                 </div>
                 <div className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${getStatusColor(boitier.status)}`}>
                   {boitier.status}
                 </div>
              </div>

              <div className="space-y-4 mb-6">
                 <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-bold uppercase tracking-widest">Utilisateur</span>
                    <span className="text-slate-200 font-black">{getAgentName(boitier.agentId)}</span>
                 </div>
                 <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-bold uppercase tracking-widest">Site d'attache</span>
                    <span className="text-slate-200 font-black">{boitier.siteAffecte}</span>
                 </div>
                 <div className="space-y-2">
                    <div className="flex justify-between text-[10px] font-black">
                       <span className="text-slate-500 uppercase tracking-widest">Énergie restante</span>
                       <span className={`${boitier.batterie < 20 ? 'text-red-500' : 'text-blue-400'}`}>{boitier.batterie}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                       <div className={`h-full transition-all duration-1000 ${boitier.batterie < 20 ? 'bg-red-500' : 'bg-blue-500'}`} style={{ width: `${boitier.batterie}%` }}></div>
                    </div>
                 </div>
              </div>

              <div className="flex gap-2">
                 <button className="flex-1 py-3 bg-slate-900 hover:bg-slate-800 text-[10px] font-black uppercase text-slate-400 border border-slate-800 rounded-xl transition-all flex items-center justify-center gap-2">
                   <i className="fas fa-satellite-dish"></i> Ping Signal
                 </button>
                 <button 
                  onClick={() => {
                    setViewMode('map');
                    setTimeout(() => {
                      mapInstanceRef.current?.setView([boitier.latitude, boitier.longitude], 16);
                    }, 100);
                  }}
                  className="w-12 h-12 bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 border border-blue-500/30 rounded-xl flex items-center justify-center transition-all"
                 >
                   <i className="fas fa-crosshairs"></i>
                 </button>
              </div>
            </div>
          ))}
          {filteredBoitiers.length === 0 && (
            <div className="col-span-full py-20 glass-panel rounded-[32px] border border-dashed border-slate-800 text-center">
               <i className="fas fa-search text-4xl text-slate-800 mb-4"></i>
               <p className="text-xs font-black text-slate-500 uppercase tracking-[0.2em]">Aucun terminal trouvé pour ce périmètre</p>
            </div>
          )}
        </div>
      )}

      {/* Modal d'ajout de boitier */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
          <div className="relative w-full max-w-2xl glass-panel rounded-[40px] border border-blue-500/30 shadow-2xl overflow-hidden animate-slide-up">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-8 flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-black text-white uppercase tracking-tight">Configuration DATI</h2>
                <p className="text-blue-100/70 text-[10px] font-bold uppercase tracking-widest mt-1">Enregistrement d'un nouveau terminal de sécurité</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white"><i className="fas fa-times"></i></button>
            </div>

            <form onSubmit={handleAddBoitier} className="p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2 space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Alias du Terminal</label>
                  <input required type="text" value={formData.nom} onChange={(e) => setFormData({...formData, nom: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-3 px-4 text-white font-bold outline-none" placeholder="Unit Alpha-0X" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Numéro IMEI</label>
                  <input required type="text" value={formData.imei} onChange={(e) => setFormData({...formData, imei: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-3 px-4 text-white font-bold outline-none" placeholder="8624XXXXXXXXX" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Site de référence</label>
                  <select value={formData.siteAffecte} onChange={(e) => setFormData({...formData, siteAffecte: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-3 px-4 text-white font-bold outline-none">
                    {sites.map(s => <option key={s.id} value={s.nom}>{s.nom}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Latitude</label>
                  <input required type="number" step="any" value={formData.latitude} onChange={(e) => setFormData({...formData, latitude: Number(e.target.value)})} className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-3 px-4 text-white font-bold outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Longitude</label>
                  <input required type="number" step="any" value={formData.longitude} onChange={(e) => setFormData({...formData, longitude: Number(e.target.value)})} className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-3 px-4 text-white font-bold outline-none" />
                </div>
              </div>

              <div className="pt-6 flex gap-4">
                <button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-black uppercase text-xs tracking-[0.2em] py-4 rounded-2xl shadow-xl shadow-blue-900/40 transition-all">
                  Confirmer l'ajout
                </button>
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-8 py-4 bg-slate-800 text-slate-400 font-black uppercase text-xs tracking-widest rounded-2xl hover:bg-slate-700">Annuler</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .custom-div-icon {
          background: none;
          border: none;
        }
        .animate-fade-in { animation: fadeIn 0.5s ease-out; }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
      `}</style>
    </div>
  );
};

export default PanicButtons;
