
export enum AgentStatus {
  ACTIF = 'actif',
  INACTIF = 'inactif',
  CONGE = 'congé'
}

export enum AlertLevel {
  URGENCE = 'urgence',
  MOYENNE = 'moyenne',
  BASSE = 'basse'
}

export enum EnginType {
  VEHICULE = 'véhicule de patrouille',
  DRONE = 'drone de surveillance',
  ROBOT = 'robot terrestre',
  MOTO = 'moto d\'intervention'
}

export enum EnginStatus {
  MOUVEMENT = 'en mouvement',
  ARRET = 'à l\'arrêt',
  CHARGE = 'en charge',
  ALERTE = 'alerte système'
}

export enum BoitierStatus {
  ONLINE = 'en ligne',
  OFFLINE = 'hors ligne',
  LOW_BATTERY = 'batterie faible',
  ALERT = 'alerte active'
}

export interface BoitierAlerte {
  id: number;
  imei: string;
  nom: string;
  status: BoitierStatus;
  batterie: number;
  signal: number; // 0-100
  agentId?: number;
  siteAffecte: string;
  derniere_com: string;
  latitude: number;
  longitude: number;
}

export interface Engin {
  id: number;
  matricule: string;
  nom: string;
  type: EnginType;
  statut: EnginStatus;
  vitesse: number;
  batterie: number;
  latitude: number;
  longitude: number;
  dernier_signal: string;
  site_affecte: string;
  agentChauffeurId?: number; // Lien vers l'agent conducteur
  historique_trajet: [number, number][]; 
}

export interface Agent {
  id: number;
  matricule: string;
  code: string; // Numéro de code interne
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  grade: string;
  site: string;
  statut: AgentStatus;
  date_embauche: string;
  dernier_pointage: string;
}

export interface Site {
  id: number;
  nom: string;
  type: string;
  adresse: string;
  ville: string;
  code_postal: string;
  statut: string;
  agents: number;
  alertes: number;
  superficie: number;
  date_creation: string;
  latitude: number;
  longitude: number;
}

export interface Alerte {
  id: number;
  type: string;
  site: string;
  criticite: AlertLevel;
  agent: string;
  statut: string;
  date: string;
  lue: boolean;
  description?: string;
  image_url?: string;
}

export interface User {
  id: number;
  username: string;
  nom: string;
  email: string;
  role: string;
  permissions: string[];
}

export type InspectionStatus = 'conforme' | 'alerte' | 'infraction';

export interface InspectionRecord {
  id: number;
  agentId: number;
  agentName: string;
  siteName: string;
  date: string;
  inspecteur: string;
  status: InspectionStatus;
  infractions: string[];
  notes: string;
}
