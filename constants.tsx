
import React from 'react';

export const COLORS = {
  primary: '#3b82f6',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  info: '#06b6d4',
  dark: '#0f172a',
  slate: '#1e293b',
};

export const SECTIONS = [
  { id: 'dashboard', label: 'Tableau de Bord', icon: <i className="fas fa-chart-line"></i> },
  { id: 'inspection', label: 'Inspection Sites', icon: <i className="fas fa-clipboard-check"></i> },
  { id: 'agents', label: 'Agents', icon: <i className="fas fa-users-viewfinder"></i> },
  { id: 'panic-buttons', label: 'Boitiers Alerte', icon: <i className="fas fa-pager"></i> },
  { id: 'engins', label: 'Flotte & Engins', icon: <i className="fas fa-truck-monster"></i> },
  { id: 'sites', label: 'Sites', icon: <i className="fas fa-building-shield"></i> },
  { id: 'alertes', label: 'Alertes', icon: <i className="fas fa-triangle-exclamation"></i> },
  { id: 'ai-assistant', label: 'Assistant Automatisé', icon: <i className="fas fa-brain"></i> },
  { id: 'parametres', label: 'Paramètres', icon: <i className="fas fa-sliders"></i> },
  { id: 'corbeille', label: 'Corbeille', icon: <i className="fas fa-trash-can"></i> },
];
