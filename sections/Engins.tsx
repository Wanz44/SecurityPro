
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Engin, EnginStatus, EnginType, Agent } from '../types';
import ConfirmationModal from '../components/ConfirmationModal';

declare const L: any;

interface EnginsProps {
  initialEngins: Engin[];
  agents: Agent[];
  onMoveToTrash: (id: number) => void;
}

const Engins: React.FC<EnginsProps> = ({ initialEngins, agents, onMoveToTrash }) => {
  const [isSatellite, setIsSatellite] = useState(false);
  const [selectedEnginId, setSelectedEnginId] = useState<number | null>(null);
  const [engins, setEngins] = useState<Engin[]>(initialEngins);
  const [showTrashConfirm, setShowTrashConfirm] = useState<number | null>(null);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<{ [key: number]: any }>({});
  const layerTacticalRef = useRef<any>(null);
  const layerSatelliteRef = useRef<any>(null);

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    // Centrage sur Kinshasa
    const map = L.map(mapContainerRef.current, {
      center: [-4.325, 15.322],
      zoom: 12,
      zoomControl: false,
      attributionControl: true
    });

    layerTacticalRef.current = L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', { attribution: '&copy; CARTO' });
    layerSatelliteRef.current = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { attribution: 'Esri' });

    layerTacticalRef.current.addTo(map);
    mapInstanceRef.current = map;

    return () => { map.remove(); mapInstanceRef.current = null; };
  }, []);

  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;
    if (isSatellite) { map.removeLayer(layerTacticalRef.current); layerSatelliteRef.current.addTo(map); }
    else { map.removeLayer(layerSatelliteRef.current); layerTacticalRef.current.addTo(map); }
  }, [isSatellite]);

  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    engins.forEach(engin => {
      const isAlert = engin.statut === EnginStatus.ALERTE;
      const config = { color: isAlert ? 'text-white' : 'text-blue-400', border: isAlert ? 'border-red-500' : 'border-blue-500/50' };
      
      const iconHtml = `
        <div class="relative flex items-center justify-center">
          ${isAlert ? `<div class="absolute inset-0 w-12 h-12 -top-2 -left-2 rounded-full bg-red-600 opacity-40 animate-ping"></div>` : ''}
          <div class="relative w-8 h-8 rounded-xl border-2 bg-slate-950/90 flex items-center justify-center ${isAlert ? 'text-white border-red-500 bg-red-600 shadow-[0_0_25px_#ef4444]' : config.color + ' ' + config.border} ${selectedEnginId === engin.id ? 'scale-125 border-white shadow-xl' : ''}">
            <i class="fas ${getEnginIcon(engin.type)} text-[10px]"></i>
          </div>
        </div>
      `;

      const customIcon = L.divIcon({ html: iconHtml, className: 'custom-div-icon', iconSize: [32, 32], iconAnchor: [16, 16] });

      if (markersRef.current[engin.id]) {
        markersRef.current[engin.id].setLatLng([engin.latitude, engin.longitude]);
        markersRef.current[engin.id].setIcon(customIcon);
      } else {
        const marker = L.marker([engin.latitude, engin.longitude], { icon: customIcon }).addTo(map);
        marker.on('click', () => setSelectedEnginId(engin.id));
        markersRef.current[engin.id] = marker;
      }
    });
  }, [engins, selectedEnginId]);

  const getEnginIcon = (type: EnginType) => {
    switch (type) {
      case EnginType.DRONE: return 'fa-drone';
      case EnginType.VEHICULE: return 'fa-car-side';
      case EnginType.ROBOT: return 'fa-robot';
      case EnginType.MOTO: return 'fa-motorcycle';
      default: return 'fa-truck';
    }
  };

  const selectedEngin = useMemo(() => engins.find(e => e.id === selectedEnginId), [engins, selectedEnginId]);
  
  const getChauffeur = (chauffeurId?: number) => {
    if (!chauffeurId) return null;
    return agents.find(a => a.id === chauffeurId);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-glow-blue uppercase">Flotte Kinshasa</h1>
          <p className="text-slate-400 mt-1 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
            Surveillance GPS Active - Ville de Kinshasa
          </p>
        </div>
        <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800">
           <button onClick={() => setIsSatellite(false)} className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${!isSatellite ? 'bg-blue-600 text-white' : 'text-slate-500'}`}>TACK</button>
           <button onClick={() => setIsSatellite(true)} className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${isSatellite ? 'bg-blue-600 text-white' : 'text-slate-500'}`}>SAT</button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        <div className="xl:col-span-3 h-[600px] glass-panel rounded-[40px] border border-slate-800 overflow-hidden relative shadow-2xl">
          <div ref={mapContainerRef} className="w-full h-full z-0"></div>
          
          {selectedEngin && (
            <div className="absolute top-6 left-6 w-80 bg-slate-950/95 backdrop-blur-3xl border border-blue-500/30 p-6 rounded-[28px] shadow-2xl z-30 animate-bounce-in">
              <div className="flex justify-between items-start mb-4">
                 <h5 className="font-black text-white text-lg uppercase tracking-tight">{selectedEngin.nom}</h5>
                 <button onClick={() => setSelectedEnginId(null)} className="text-slate-500 hover:text-white transition-colors"><i className="fas fa-times"></i></button>
              </div>

              {/* Identity of Driver */}
              <div className="mb-6 p-4 rounded-2xl bg-blue-600/5 border border-blue-500/20">
                 <p className="text-[8px] font-black text-blue-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                   <i className="fas fa-id-card-clip"></i> Chauffeur / Pilote Assigné
                 </p>
                 {getChauffeur(selectedEngin.agentChauffeurId) ? (
                   <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center font-black text-slate-300">
                        {getChauffeur(selectedEngin.agentChauffeurId)?.nom.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-black text-slate-100 uppercase tracking-tight">
                          {getChauffeur(selectedEngin.agentChauffeurId)?.prenom} {getChauffeur(selectedEngin.agentChauffeurId)?.nom}
                        </p>
                        <p className="text-[10px] text-slate-500 font-bold">{getChauffeur(selectedEngin.agentChauffeurId)?.matricule}</p>
                      </div>
                   </div>
                 ) : (
                   <p className="text-xs italic text-slate-500 font-bold uppercase">Aucun agent assigné</p>
                 )}
              </div>

              <div className="grid grid-cols-2 gap-3 mb-6">
                 <div className="bg-slate-900/50 p-3 rounded-xl border border-slate-800/50">
                    <p className="text-[8px] text-slate-500 font-bold uppercase mb-1">Vitesse</p>
                    <p className="text-sm font-black text-slate-100">{Math.round(selectedEngin.vitesse)} km/h</p>
                 </div>
                 <div className="bg-slate-900/50 p-3 rounded-xl border border-slate-800/50">
                    <p className="text-[8px] text-slate-500 font-bold uppercase mb-1">Batterie</p>
                    <p className="text-sm font-black text-emerald-400">{Math.round(selectedEngin.batterie)}%</p>
                 </div>
              </div>

              <div className="flex gap-2">
                 <button className="flex-1 py-3 bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-black uppercase rounded-xl transition-all shadow-lg shadow-blue-900/40">Flux Caméra</button>
                 <button onClick={() => setShowTrashConfirm(selectedEngin.id)} className="w-12 h-12 bg-red-600/10 text-red-500 rounded-xl border border-red-500/20 flex items-center justify-center hover:bg-red-600 hover:text-white transition-all"><i className="fas fa-trash-arrow-up"></i></button>
              </div>
            </div>
          )}
        </div>

        <div className="glass-panel p-6 rounded-[32px] border border-slate-800 overflow-y-auto max-h-[600px] custom-scrollbar space-y-4 shadow-2xl">
          <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-2 px-2">Unités en Secteur</h3>
          {engins.map(engin => {
            const chauffeur = getChauffeur(engin.agentChauffeurId);
            return (
              <div 
                key={engin.id} 
                onClick={() => { setSelectedEnginId(engin.id); mapInstanceRef.current?.panTo([engin.latitude, engin.longitude]); }}
                className={`p-4 rounded-2xl border transition-all cursor-pointer group ${selectedEnginId === engin.id ? 'bg-blue-600/10 border-blue-500 ring-1 ring-blue-500/20' : 'bg-slate-900/40 border-slate-800 hover:border-slate-700'}`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center text-slate-500 group-hover:text-blue-400 transition-colors ${selectedEnginId === engin.id ? 'text-blue-400' : ''}`}>
                    <i className={`fas ${getEnginIcon(engin.type)}`}></i>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-black text-slate-100 uppercase truncate tracking-tight">{engin.nom}</h4>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[9px] text-slate-500 font-bold uppercase">{engin.matricule}</span>
                      {chauffeur && (
                        <>
                          <span className="w-1 h-1 rounded-full bg-slate-700"></span>
                          <span className="text-[9px] text-blue-400/80 font-black uppercase truncate italic">
                            {chauffeur.nom}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <ConfirmationModal 
        isOpen={showTrashConfirm !== null}
        title="Retrait de la Flotte"
        message="Voulez-vous déplacer ce véhicule vers la corbeille de maintenance ?"
        confirmLabel="Mettre en Corbeille"
        type="warning"
        onConfirm={() => { if(showTrashConfirm) { onMoveToTrash(showTrashConfirm); setShowTrashConfirm(null); setSelectedEnginId(null); } }}
        onCancel={() => setShowTrashConfirm(null)}
      />

      <style>{`
        .custom-div-icon { background: none; border: none; }
        .custom-scrollbar::-webkit-scrollbar { width: 3px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 10px; }
      `}</style>
    </div>
  );
};

export default Engins;
