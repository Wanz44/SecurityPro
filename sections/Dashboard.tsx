
import React, { useMemo } from 'react';
import { Agent, Site, Alerte, AgentStatus, AlertLevel } from '../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell } from 'recharts';

interface DashboardProps {
  agents: Agent[];
  sites: Site[];
  alertes: Alerte[];
}

const Dashboard: React.FC<DashboardProps> = ({ agents, sites, alertes }) => {
  const stats = useMemo(() => {
    return {
      totalAgents: agents.length,
      activeAgents: agents.filter(a => a.statut === AgentStatus.ACTIF).length,
      activeSites: sites.length,
      unreadAlerts: alertes.filter(a => !a.lue).length,
      urgentAlerts: alertes.filter(a => a.criticite === AlertLevel.URGENCE).length,
    };
  }, [agents, sites, alertes]);

  const activityData = [
    { name: 'Lun', alerts: 12 },
    { name: 'Mar', alerts: 19 },
    { name: 'Mer', alerts: 8 },
    { name: 'Jeu', alerts: 15 },
    { name: 'Ven', alerts: 22 },
    { name: 'Sam', alerts: 7 },
    { name: 'Dim', alerts: 9 },
  ];

  const repartitionData = [
    { name: 'Intrusion', value: 35 },
    { name: 'Incendie', value: 20 },
    { name: 'Panique', value: 15 },
    { name: 'Médical', value: 30 },
  ];

  const PIE_COLORS = ['#3b82f6', '#ef4444', '#f59e0b', '#10b981'];

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-glow-blue">Tableau de Bord Stratégique</h1>
          <p className="text-slate-400 mt-1">Surveillance globale et analytique du réseau de sécurité.</p>
        </div>
        <div className="flex gap-2">
          <button className="bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-lg text-sm font-medium transition-all">
            <i className="fas fa-calendar-range mr-2"></i> Derniers 7 jours
          </button>
          <button className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-lg shadow-blue-900/40">
            <i className="fas fa-file-export mr-2"></i> Exporter Rapport
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard label="Agents Actifs" value={stats.activeAgents} total={stats.totalAgents} icon="fa-users" color="blue" />
        <StatCard label="Sites Surveillés" value={stats.activeSites} icon="fa-building" color="green" />
        <StatCard label="Alertes Non Lues" value={stats.unreadAlerts} icon="fa-bell" color="orange" trend="+5%" />
        <StatCard label="Urgences Critiques" value={stats.urgentAlerts} icon="fa-triangle-exclamation" color="red" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Charts Section */}
        <div className="lg:col-span-2 glass-panel rounded-3xl p-8 border border-slate-800 shadow-2xl">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold flex items-center gap-3">
              <i className="fas fa-chart-area text-blue-400"></i> Flux d'Alertes Hebdomadaire
            </h3>
            <div className="flex gap-2">
              <span className="flex items-center gap-1.5 text-xs text-slate-400 bg-slate-900 px-2 py-1 rounded">
                <span className="w-2 h-2 rounded-full bg-blue-500"></span> Alertes totales
              </span>
            </div>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activityData}>
                <defs>
                  <linearGradient id="colorAlerts" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" axisLine={false} tickLine={false} fontSize={12} />
                <YAxis stroke="#64748b" axisLine={false} tickLine={false} fontSize={12} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                  itemStyle={{ color: '#f1f5f9' }}
                />
                <Area type="monotone" dataKey="alerts" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorAlerts)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Repartition Section */}
        <div className="glass-panel rounded-3xl p-8 border border-slate-800 shadow-2xl">
          <h3 className="text-xl font-bold mb-8 flex items-center gap-3">
            <i className="fas fa-chart-pie text-orange-400"></i> Nature des Incidents
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={repartitionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {repartitionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-6">
            {repartitionData.map((entry, index) => (
              <div key={entry.name} className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[index] }}></span>
                <span className="text-xs text-slate-400 font-medium">{entry.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Alerts Table */}
      <div className="glass-panel rounded-3xl border border-slate-800 overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-slate-800 flex justify-between items-center">
          <h3 className="text-xl font-bold flex items-center gap-3">
            <i className="fas fa-list-check text-blue-400"></i> Alertes Récentes
          </h3>
          <button className="text-blue-400 text-sm font-medium hover:underline">Voir tout</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-900/50 text-slate-400 text-xs font-bold uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Date/Heure</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Site</th>
                <th className="px-6 py-4">Criticité</th>
                <th className="px-6 py-4">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {alertes.slice(0, 5).map(alerte => (
                <tr key={alerte.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium">{new Date(alerte.date).toLocaleString('fr-FR')}</td>
                  <td className="px-6 py-4 text-sm font-bold">{alerte.type}</td>
                  <td className="px-6 py-4 text-sm text-slate-400">{alerte.site}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                      alerte.criticite === AlertLevel.URGENCE ? 'bg-red-500/10 text-red-500 border border-red-500/20' : 
                      alerte.criticite === AlertLevel.MOYENNE ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' : 
                      'bg-blue-500/10 text-blue-500 border border-blue-500/20'
                    }`}>
                      {alerte.criticite}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="flex items-center gap-1.5 text-xs text-slate-400">
                      <span className={`w-1.5 h-1.5 rounded-full ${alerte.statut === 'résolue' ? 'bg-green-500' : 'bg-yellow-500 animate-pulse'}`}></span>
                      {alerte.statut}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ label: string, value: number, total?: number, icon: string, color: string, trend?: string }> = ({ label, value, total, icon, color, trend }) => {
  const colorMap: Record<string, string> = {
    blue: 'from-blue-500 to-indigo-600',
    green: 'from-green-500 to-emerald-600',
    orange: 'from-orange-500 to-amber-600',
    red: 'from-red-500 to-rose-600'
  };

  return (
    <div className="glass-panel p-6 rounded-3xl border border-slate-800 hover:border-blue-500/50 transition-all group shadow-xl">
      <div className="flex justify-between items-start mb-4">
        <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${colorMap[color]} flex items-center justify-center text-white text-xl shadow-lg`}>
          <i className={`fas ${icon}`}></i>
        </div>
        {trend && (
          <span className="text-green-400 text-xs font-bold bg-green-400/10 px-2 py-1 rounded-full">
            {trend} <i className="fas fa-arrow-up ml-1"></i>
          </span>
        )}
      </div>
      <h4 className="text-3xl font-extrabold text-slate-100">{value}</h4>
      <p className="text-sm text-slate-500 font-medium">{label}</p>
      {total && (
        <div className="mt-4 space-y-2">
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div 
              className={`h-full bg-gradient-to-r ${colorMap[color]}`} 
              style={{ width: `${(value/total) * 100}%` }}
            ></div>
          </div>
          <div className="flex justify-between text-[10px] text-slate-500 font-bold">
            <span>{Math.round((value/total) * 100)}% DU TOTAL</span>
            <span>CAPACITÉ: {total}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
