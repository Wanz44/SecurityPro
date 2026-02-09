
import React, { useState } from 'react';
import { Alerte, AlertLevel } from '../types';
import { analyzeIncidentImage } from '../geminiService';

interface AlertesSectionProps {
  alertes: Alerte[];
  setAlertes: React.Dispatch<React.SetStateAction<Alerte[]>>;
  onAddAlerte: (alerte: Alerte) => void;
}

const AlertesSection: React.FC<AlertesSectionProps> = ({ alertes, setAlertes, onAddAlerte }) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
        setAnalysis('');
      };
      reader.readAsDataURL(file);
    }
  };

  const runAnalysis = async () => {
    if (!selectedImage) return;
    setIsAnalyzing(true);
    try {
      const base64Data = selectedImage.split(',')[1];
      const result = await analyzeIncidentImage(base64Data, "Identifie toute menace potentielle, brèche de sécurité ou objet suspect dans cette image de surveillance.");
      setAnalysis(result || "Aucun détail trouvé.");
    } catch (err) {
      setAnalysis("Erreur lors de l'analyse automatisée.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-glow-blue">Centre des Opérations & Alertes</h1>
          <p className="text-slate-400 mt-1">Surveillance temps réel et analyse d'incidents automatisée.</p>
        </div>
        <div className="flex gap-4">
          <label className="bg-slate-800 hover:bg-slate-700 px-6 py-3 rounded-xl cursor-pointer font-bold transition-all shadow-xl">
            <i className="fas fa-camera-retro mr-2"></i> Analyser Photo
            <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
          </label>
        </div>
      </div>

      {selectedImage && (
        <div className="glass-panel p-8 rounded-[32px] border-2 border-blue-500/30 flex flex-col md:flex-row gap-8 animate-slide-up shadow-2xl shadow-blue-900/20">
          <div className="w-full md:w-1/2 space-y-4">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <i className="fas fa-eye text-blue-400"></i> Inspection Visuelle
            </h3>
            <div className="aspect-video bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 relative group">
              <img src={selectedImage} alt="Incident" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </div>
            <div className="flex gap-4">
              <button 
                onClick={runAnalysis}
                disabled={isAnalyzing}
                className={`flex-1 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
                  isAnalyzing ? 'bg-slate-800 text-slate-500' : 'bg-blue-600 hover:bg-blue-500 text-white'
                }`}
              >
                {isAnalyzing ? <><i className="fas fa-spinner animate-spin"></i> Traitement...</> : <><i className="fas fa-brain"></i> Analyser Automatiquement</>}
              </button>
              <button onClick={() => setSelectedImage(null)} className="px-6 py-3 bg-slate-800 rounded-xl hover:bg-slate-700 transition-all">Annuler</button>
            </div>
          </div>
          <div className="w-full md:w-1/2 flex flex-col">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <i className="fas fa-robot text-blue-400"></i> Diagnostic Automatisé
            </h3>
            <div className="flex-1 bg-slate-950/50 rounded-2xl p-6 border border-slate-800 overflow-y-auto max-h-[300px] text-slate-300 italic leading-relaxed">
              {isAnalyzing ? (
                <div className="flex flex-col items-center justify-center h-full space-y-4 opacity-40">
                  <i className="fas fa-magnifying-glass-chart text-4xl animate-pulse"></i>
                  <p>Numérisation automatisée des motifs...</p>
                </div>
              ) : analysis || "Chargez une image et lancez l'analyse pour obtenir un diagnostic automatique des risques."}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Alerts List */}
        <div className="lg:col-span-3 space-y-6">
          <div className="glass-panel rounded-3xl border border-slate-800 overflow-hidden shadow-xl">
            <div className="p-6 bg-slate-900/50 flex justify-between items-center border-b border-slate-800">
              <h3 className="font-bold uppercase tracking-widest text-xs text-slate-500">Registre des Incidents</h3>
              <div className="flex gap-2">
                <button className="p-2 hover:bg-slate-800 rounded-lg text-slate-400"><i className="fas fa-filter"></i></button>
                <button className="p-2 hover:bg-slate-800 rounded-lg text-slate-400"><i className="fas fa-sort"></i></button>
              </div>
            </div>
            <div className="divide-y divide-slate-800">
              {alertes.map(alerte => (
                <div key={alerte.id} className="p-6 hover:bg-slate-800/30 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 group">
                  <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg ${
                      alerte.criticite === AlertLevel.URGENCE ? 'bg-red-500/20 text-red-500' : 
                      alerte.criticite === AlertLevel.MOYENNE ? 'bg-yellow-500/20 text-yellow-500' : 
                      'bg-blue-500/20 text-blue-400'
                    }`}>
                      <i className={`fas ${
                        alerte.type === 'Intrusion' ? 'fa-user-ninja' : 
                        alerte.type === 'Incendie' ? 'fa-fire' : 
                        alerte.type === 'Panique' ? 'fa-hand-pointer' : 
                        'fa-triangle-exclamation'
                      } text-xl`}></i>
                    </div>
                    <div>
                      <div className="flex items-center gap-3">
                        <h4 className="font-bold text-slate-100">{alerte.type}</h4>
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${
                           alerte.criticite === AlertLevel.URGENCE ? 'border-red-500/30 text-red-400' : 
                           alerte.criticite === AlertLevel.MOYENNE ? 'border-yellow-500/30 text-yellow-400' : 
                           'border-blue-500/30 text-blue-400'
                        }`}>
                          {alerte.criticite}
                        </span>
                      </div>
                      <p className="text-sm text-slate-400 font-medium flex items-center gap-2 mt-1">
                        <i className="fas fa-building text-xs"></i> {alerte.site}
                        <span className="text-slate-600">|</span>
                        <i className="fas fa-user-shield text-xs"></i> {alerte.agent}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between sm:justify-end gap-6">
                    <div className="text-right sm:block">
                      <p className="text-sm font-bold text-slate-200">{new Date(alerte.date).toLocaleTimeString('fr-FR')}</p>
                      <p className="text-xs text-slate-500">{new Date(alerte.date).toLocaleDateString('fr-FR')}</p>
                    </div>
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center text-slate-400 hover:text-blue-400 hover:border-blue-500/50">
                        <i className="fas fa-eye"></i>
                      </button>
                      <button className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center text-slate-400 hover:text-green-400 hover:border-green-500/50">
                        <i className="fas fa-check"></i>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 shadow-xl">
            <h4 className="font-bold text-slate-100 mb-4 flex items-center gap-2">
              <i className="fas fa-circle-info text-blue-400"></i> Résumé Status
            </h4>
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-slate-950/50 border border-slate-800">
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">Alertes Actives</p>
                <p className="text-2xl font-black text-slate-100">{alertes.filter(a => a.statut !== 'résolue').length}</p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-950/50 border border-slate-800">
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">Temps de Réponse Moy.</p>
                <p className="text-2xl font-black text-blue-400">4m 23s</p>
              </div>
            </div>
          </div>
          
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 shadow-xl">
            <h4 className="font-bold text-slate-100 mb-4">Urgences Proches</h4>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-800/50 transition-colors cursor-pointer group">
                <div className="w-8 h-8 rounded-lg bg-red-500/10 text-red-500 flex items-center justify-center group-hover:bg-red-500 group-hover:text-white transition-all">
                  <i className="fas fa-hospital text-sm"></i>
                </div>
                <div>
                  <p className="text-xs font-bold">Hôpital Central</p>
                  <p className="text-[10px] text-slate-500">1.2 km - 4 min</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-800/50 transition-colors cursor-pointer group">
                <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center group-hover:bg-blue-500 group-hover:text-white transition-all">
                  <i className="fas fa-building-shield text-sm"></i>
                </div>
                <div>
                  <p className="text-xs font-bold">Commissariat Nord</p>
                  <p className="text-[10px] text-slate-500">0.8 km - 2 min</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlertesSection;
