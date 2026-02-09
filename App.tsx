
import React, { useState, useEffect, useCallback } from 'react';
import { Agent, Site, Alerte, User, AgentStatus, AlertLevel, BoitierAlerte, BoitierStatus, Engin, EnginType, EnginStatus } from './types';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './sections/Dashboard';
import Agents from './sections/Agents';
import Sites from './sections/Sites';
import Engins from './sections/Engins';
import Inspection from './sections/Inspection';
import AlertesSection from './sections/Alertes';
import PanicButtons from './sections/PanicButtons';
import AIAssistant from './sections/AIAssistant';
import Parametres from './sections/Parametres';
import Corbeille from './sections/Corbeille';
import Login from './components/Login';
import ConfirmationModal from './components/ConfirmationModal';
import { playAudioAlert } from './geminiService';

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentSection, setCurrentSection] = useState('dashboard');
  
  // États actifs
  const [agents, setAgents] = useState<Agent[]>([]);
  const [sites, setSites] = useState<Site[]>([]);
  const [alertes, setAlertes] = useState<Alerte[]>([]);
  const [boitiers, setBoitiers] = useState<BoitierAlerte[]>([]);
  const [engins, setEngins] = useState<Engin[]>([]);

  // États Corbeille
  const [deletedAgents, setDeletedAgents] = useState<Agent[]>([]);
  const [deletedSites, setDeletedSites] = useState<Site[]>([]);
  const [deletedBoitiers, setDeletedBoitiers] = useState<BoitierAlerte[]>([]);
  const [deletedEngins, setDeletedEngins] = useState<Engin[]>([]);

  const [notifications, setNotifications] = useState<{ id: number, message: string, type: string }[]>([]);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const showNotification = useCallback((message: string, type: string = 'info') => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);
  }, []);

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentUser(null);
    localStorage.removeItem('security_user');
    setShowLogoutConfirm(false);
  };

  useEffect(() => {
    const savedUserStr = localStorage.getItem('security_user');
    if (savedUserStr) {
      try {
        const parsedUser = JSON.parse(savedUserStr);
        if (parsedUser && typeof parsedUser === 'object' && parsedUser.nom) {
          setCurrentUser(parsedUser);
          setIsLoggedIn(true);
        }
      } catch (e) { localStorage.removeItem('security_user'); }
    }

    // Initialisation contextuelle : Kinshasa, RDC
    const initialAgents: Agent[] = Array.from({ length: 12 }, (_, i) => ({
      id: i + 1,
      matricule: `KNS-AG-${String(i + 1).padStart(3, '0')}`,
      code: `${1000 + i}`,
      nom: ['Mulumba', 'Kabasele', 'Tshibanda', 'Mputu', 'Ngoy'][i % 5],
      prenom: ['Jean', 'Patrick', 'Dieudonné', 'Félix', 'Alphonse'][i % 5],
      email: `agent${i + 1}@kns-security.cd`,
      telephone: `+243 81 000 00 ${String(i).padStart(2, '0')}`,
      grade: i % 3 === 0 ? 'Chef de Poste' : 'Agent de Surveillance',
      site: i % 3 === 0 ? 'Siège Gombe' : (i % 3 === 1 ? 'Dépôt Limete' : 'Résidence Ngaliema'),
      statut: AgentStatus.ACTIF,
      date_embauche: '2023-01-01',
      dernier_pointage: '07:30'
    }));

    const initialSites: Site[] = [
      { id: 1, nom: 'Siège Gombe', type: 'Bureaux', adresse: 'Boulevard du 30 Juin', ville: 'Kinshasa', code_postal: 'KNS-01', statut: 'actif', agents: 10, alertes: 2, superficie: 2500, date_creation: '2023-01-15', latitude: -4.3120, longitude: 15.3050 },
      { id: 2, nom: 'Dépôt Limete', type: 'Industriel', adresse: '1ère Rue Limete', ville: 'Kinshasa', code_postal: 'KNS-10', statut: 'actif', agents: 15, alertes: 1, superficie: 12000, date_creation: '2023-02-20', latitude: -4.3450, longitude: 15.3350 },
      { id: 3, nom: 'Résidence Ngaliema', type: 'Résidentiel', adresse: 'Quartier Ma Campagne', ville: 'Kinshasa', code_postal: 'KNS-03', statut: 'actif', agents: 4, alertes: 0, superficie: 1500, date_creation: '2023-05-10', latitude: -4.3550, longitude: 15.2650 }
    ];

    const initialEngins: Engin[] = [
      { id: 1, matricule: 'KNS-MOT-01', nom: 'Intervention Rapide A', type: EnginType.MOTO, statut: EnginStatus.MOUVEMENT, vitesse: 35, batterie: 90, latitude: -4.3150, longitude: 15.3060, dernier_signal: 'En direct', site_affecte: 'Siège Gombe', agentChauffeurId: 1, historique_trajet: [[-4.3140, 15.3040]] },
      { id: 2, matricule: 'KNS-4X4-02', nom: 'Patrouille Delta', type: EnginType.VEHICULE, statut: EnginStatus.ARRET, vitesse: 0, batterie: 75, latitude: -4.3460, longitude: 15.3360, dernier_signal: 'Il y a 2m', site_affecte: 'Dépôt Limete', agentChauffeurId: 4, historique_trajet: [[-4.3455, 15.3355]] }
    ];

    setAgents(initialAgents);
    setSites(initialSites);
    setEngins(initialEngins);
  }, []);

  const moveToTrash = (type: 'agent' | 'site' | 'boitier' | 'engin', id: number) => {
    if (type === 'agent') {
      const item = agents.find(a => a.id === id);
      if (item) {
        setDeletedAgents(prev => [item, ...prev]);
        setAgents(prev => prev.filter(a => a.id !== id));
        showNotification(`${item.prenom} ${item.nom} déplacé vers la corbeille`, "warning");
      }
    } else if (type === 'site') {
      const item = sites.find(s => s.id === id);
      if (item) {
        setDeletedSites(prev => [item, ...prev]);
        setSites(prev => prev.filter(s => s.id !== id));
        showNotification(`${item.nom} archivé en corbeille`, "warning");
      }
    } else if (type === 'engin') {
      const item = engins.find(e => e.id === id);
      if (item) {
        setDeletedEngins(prev => [item, ...prev]);
        setEngins(prev => prev.filter(e => e.id !== id));
        showNotification(`${item.nom} retiré du service actif`, "warning");
      }
    }
  };

  const renderSection = () => {
    switch (currentSection) {
      case 'dashboard': return <Dashboard agents={agents} sites={sites} alertes={alertes} />;
      case 'agents': return <Agents agents={agents} setAgents={setAgents} sites={sites} onMoveToTrash={(id) => moveToTrash('agent', id)} />;
      case 'sites': return <Sites sites={sites} setSites={setSites} agents={agents} onMoveToTrash={(id) => moveToTrash('site', id)} />;
      case 'engins': return <Engins initialEngins={engins} agents={agents} onMoveToTrash={(id) => moveToTrash('engin', id)} />;
      case 'corbeille': return (
        <Corbeille 
          deletedAgents={deletedAgents} setDeletedAgents={setDeletedAgents}
          deletedSites={deletedSites} setDeletedSites={setDeletedSites}
          deletedBoitiers={deletedBoitiers} setDeletedBoitiers={setDeletedBoitiers}
          deletedEngins={deletedEngins} setDeletedEngins={setDeletedEngins}
          onRestoreAgent={(agent) => { setAgents(prev => [agent, ...prev]); setDeletedAgents(prev => prev.filter(a => a.id !== agent.id)); showNotification("Agent restauré", "success"); }}
          onRestoreSite={(site) => { setSites(prev => [site, ...prev]); setDeletedSites(prev => prev.filter(s => s.id !== site.id)); showNotification("Site restauré", "success"); }}
          onRestoreEngin={(engin) => { setEngins(prev => [engin, ...prev]); setDeletedEngins(prev => prev.filter(e => e.id !== engin.id)); showNotification("Véhicule restauré", "success"); }}
        />
      );
      case 'inspection': return <Inspection agents={agents} sites={sites} />;
      case 'panic-buttons': return <PanicButtons boitiers={boitiers} setBoitiers={setBoitiers} agents={agents} sites={sites} />;
      case 'alertes': return <AlertesSection alertes={alertes} setAlertes={setAlertes} onAddAlerte={(a) => setAlertes(prev => [a, ...prev])} />;
      case 'ai-assistant': return <AIAssistant agents={agents} sites={sites} alertes={alertes} />;
      case 'parametres': return <Parametres user={currentUser} onLogout={() => setShowLogoutConfirm(true)} />;
      default: return <Dashboard agents={agents} sites={sites} alertes={alertes} />;
    }
  };

  if (!isLoggedIn) return <Login onLogin={(u) => { setCurrentUser(u); setIsLoggedIn(true); localStorage.setItem('security_user', JSON.stringify(u)); }} />;

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100 overflow-hidden">
      <Sidebar activeSection={currentSection} onNavigate={setCurrentSection} onLogout={() => setShowLogoutConfirm(true)} />
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {currentUser && <Header user={currentUser} onLogout={() => setShowLogoutConfirm(true)} />}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]">
          {renderSection()}
        </main>
        
        {/* Notifications */}
        <div className="fixed top-4 right-4 z-[300] space-y-2 pointer-events-none">
          {notifications.map(n => (
            <div key={n.id} className={`pointer-events-auto p-4 rounded-lg shadow-2xl glass-panel border-l-4 transform animate-bounce-in flex items-center gap-3 ${
              n.type === 'success' ? 'border-green-500' : n.type === 'error' ? 'border-red-500' : 'border-blue-500'
            }`}>
              <i className={`fas ${n.type === 'success' ? 'fa-check-circle text-green-500' : n.type === 'error' ? 'fa-exclamation-triangle text-red-500' : 'fa-info-circle text-blue-500'}`}></i>
              <span className="font-medium">{n.message}</span>
            </div>
          ))}
        </div>

        <ConfirmationModal 
          isOpen={showLogoutConfirm}
          title="Fermeture de Session"
          message="Voulez-vous vraiment vous déconnecter du serveur central de Kinshasa ?"
          confirmLabel="Confirmer"
          type="warning"
          onConfirm={handleLogout}
          onCancel={() => setShowLogoutConfirm(false)}
        />
      </div>
    </div>
  );
};

export default App;
