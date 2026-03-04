
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { storageService } from '../services/storageService';
import { Pilot, Status, Penalty } from '../types';
import { 
  User, Trophy, Award, Shield, AlertCircle, 
  Calendar, MapPin, Hash, LogOut, Edit3, 
  Zap, Star, Activity, ChevronRight, Mail, Phone
} from 'lucide-react';

const PilotDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [pilot, setPilot] = useState<Pilot | null>(null);
  const [penalties, setPenalties] = useState<Penalty[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [contactInfo, setContactInfo] = useState('');

  useEffect(() => {
    const auth = storageService.getAuth();
    if (!auth || auth.role !== 'Pilot') {
      navigate('/AdminKDO');
      return;
    }

    // Find the pilot associated with this user
    // For simplicity, we assume the username matches the pilot name or we have a mapping
    const allPilots = storageService.getPilots();
    const foundPilot = allPilots.find(p => p.name.toUpperCase() === auth.name.toUpperCase());
    
    if (foundPilot) {
      setPilot(foundPilot);
      setContactInfo(foundPilot.contact || '');
      const allPenalties = storageService.getPenalties();
      setPenalties(allPenalties.filter(pen => pen.pilotId === foundPilot.id || pen.pilotName === foundPilot.name));
    }
  }, [navigate]);

  const handleLogout = () => {
    storageService.setAuth(null);
    navigate('/');
  };

  const handleSaveContact = () => {
    if (!pilot) return;
    const allPilots = storageService.getPilots();
    const updated = allPilots.map(p => p.id === pilot.id ? { ...p, contact: contactInfo } : p);
    storageService.savePilots(updated);
    setPilot({ ...pilot, contact: contactInfo });
    setIsEditing(false);
    storageService.addLog('PILOTO', `Información de contacto actualizada por el piloto: ${pilot.name}`);
  };

  if (!pilot) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-6">
        <div className="text-center">
          <AlertCircle size={48} className="text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-black oswald text-white uppercase">Perfil no vinculado</h2>
          <p className="text-zinc-500 text-sm mt-2">No se encontró un registro de piloto vinculado a este usuario.</p>
          <button onClick={handleLogout} className="mt-6 text-blue-500 font-bold uppercase text-xs">Cerrar Sesión</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-400 font-sans pb-20">
      {/* HEADER */}
      <header className="bg-zinc-900/50 border-b border-white/5 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-24 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-blue-600 p-3 rounded-2xl shadow-xl shadow-blue-600/20">
              <User className="text-white" size={28} />
            </div>
            <div>
              <h1 className="text-2xl font-black oswald uppercase text-white italic tracking-tighter leading-none">Portal del Piloto</h1>
              <p className="text-[8px] font-black text-zinc-500 uppercase tracking-[0.3em] mt-1">KDO Official Driver Network</p>
            </div>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-2 text-zinc-500 hover:text-red-500 transition-colors font-black uppercase text-[10px] tracking-widest">
            <LogOut size={18} /> Salir
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 mt-12 grid grid-cols-1 lg:grid-cols-3 gap-10">
        
        {/* LEFT COLUMN: PROFILE CARD */}
        <div className="space-y-8">
          <div className="bg-zinc-900 border border-white/5 rounded-[3rem] p-10 relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 p-10 opacity-5"><User size={150} className="text-blue-500" /></div>
            
            <div className="flex flex-col items-center text-center mb-10">
              <div className="w-32 h-32 bg-zinc-800 rounded-[2.5rem] border-4 border-blue-600/20 flex items-center justify-center text-5xl font-black oswald text-blue-500 mb-6 shadow-2xl">
                {pilot.name[0]}
              </div>
              <h2 className="text-3xl font-black oswald uppercase text-white italic tracking-tighter leading-tight">{pilot.name}</h2>
              <div className="flex items-center gap-2 mt-2">
                <span className="bg-blue-600 text-white text-[10px] font-black uppercase px-3 py-1 rounded-lg">#{pilot.number}</span>
                <span className="text-zinc-500 text-[10px] font-black uppercase tracking-widest">{pilot.category}</span>
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-black/40 p-5 rounded-2xl border border-white/5">
                <p className="text-[8px] font-black text-zinc-500 uppercase tracking-widest mb-2">Estado de Licencia</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Shield size={14} className="text-emerald-500" />
                    <span className="text-xs font-bold text-white uppercase">Vigente</span>
                  </div>
                  <span className="text-[10px] font-black text-zinc-600 oswald italic">ID: {pilot.sportsLicense}</span>
                </div>
              </div>

              <div className="bg-black/40 p-5 rounded-2xl border border-white/5">
                <p className="text-[8px] font-black text-zinc-500 uppercase tracking-widest mb-2">Información de Contacto</p>
                {isEditing ? (
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={contactInfo} 
                      onChange={e => setContactInfo(e.target.value)}
                      className="flex-grow bg-zinc-800 border border-blue-600/50 rounded-xl px-4 py-2 text-white text-xs outline-none"
                    />
                    <button onClick={handleSaveContact} className="bg-blue-600 text-white p-2 rounded-xl"><Zap size={16} /></button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Mail size={14} className="text-blue-500" />
                      <span className="text-xs font-bold text-white">{pilot.contact || 'No especificado'}</span>
                    </div>
                    <button onClick={() => setIsEditing(true)} className="text-zinc-600 hover:text-white transition-colors"><Edit3 size={14} /></button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="bg-blue-600 p-10 rounded-[3rem] shadow-2xl shadow-blue-600/20 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-10 opacity-20 group-hover:scale-110 transition-transform duration-500"><Trophy size={120} className="text-white" /></div>
            <h3 className="text-2xl font-black oswald uppercase text-white italic mb-2">Ranking KDO</h3>
            <p className="text-blue-100 text-[10px] font-black uppercase tracking-widest mb-8">Temporada Oficial 2026</p>
            <div className="text-6xl font-black text-white oswald italic tracking-tighter">
              P{pilot.ranking}
            </div>
          </div>
        </div>

        {/* MIDDLE COLUMN: STATS & ACTIVITY */}
        <div className="lg:col-span-2 space-y-10">
          
          {/* STATS GRID */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { label: 'Victorias', value: pilot.stats.wins, icon: Trophy, color: 'text-yellow-400' },
              { label: 'Podios', value: pilot.stats.podiums, icon: Award, color: 'text-zinc-300' },
              { label: 'Pole Positions', value: pilot.stats.poles, icon: Zap, color: 'text-blue-500' },
            ].map(stat => (
              <div key={stat.label} className="bg-zinc-900 border border-white/5 p-8 rounded-[2.5rem] flex flex-col items-center text-center shadow-xl">
                <stat.icon size={32} className={`${stat.color} mb-4`} />
                <p className="text-4xl font-black text-white oswald italic mb-1">{stat.value}</p>
                <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* PENALTIES & HISTORY */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="space-y-6">
              <h3 className="text-xl font-black oswald uppercase text-white italic flex items-center gap-3">
                <Shield className="text-red-500" /> Historial de Sanciones
              </h3>
              <div className="space-y-4">
                {penalties.length > 0 ? (
                  penalties.map(p => (
                    <div key={p.id} className="bg-zinc-900 border border-red-500/20 p-6 rounded-3xl relative overflow-hidden group">
                      <div className="flex justify-between items-start mb-4">
                        <span className="bg-red-600/10 text-red-500 text-[8px] font-black uppercase px-2 py-0.5 rounded border border-red-500/20">{p.type}</span>
                        <span className="text-[8px] font-bold text-zinc-600 uppercase">{p.date}</span>
                      </div>
                      <p className="text-white text-xs font-bold uppercase leading-tight mb-2">{p.reason}</p>
                      <p className="text-[8px] font-black text-zinc-500 uppercase tracking-widest">{p.category}</p>
                    </div>
                  ))
                ) : (
                  <div className="bg-zinc-900/30 border border-white/5 p-10 rounded-[2.5rem] text-center">
                    <Activity size={32} className="text-zinc-800 mx-auto mb-4 opacity-20" />
                    <p className="text-zinc-600 text-[9px] font-black uppercase tracking-widest">No se registran sanciones</p>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-6">
              <h3 className="text-xl font-black oswald uppercase text-white italic flex items-center gap-3">
                <Activity className="text-blue-500" /> Próximos Eventos
              </h3>
              <div className="space-y-4">
                <div className="bg-zinc-900 border border-white/5 p-6 rounded-3xl flex items-center gap-6 group hover:border-blue-500 transition-all cursor-pointer">
                  <div className="bg-black w-14 h-14 rounded-2xl flex flex-col items-center justify-center border border-white/5">
                    <span className="text-[8px] font-black text-zinc-500 uppercase">MAY</span>
                    <span className="text-xl font-black text-white oswald italic">15</span>
                  </div>
                  <div className="flex-grow">
                    <h4 className="text-sm font-black text-white uppercase group-hover:text-blue-500 transition-colors">GP Ciudad de Buenos Aires</h4>
                    <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">Autódromo Oscar y Juan Gálvez</p>
                  </div>
                  <ChevronRight size={18} className="text-zinc-700 group-hover:text-white transition-colors" />
                </div>
                
                <div className="bg-zinc-900 border border-white/5 p-6 rounded-3xl flex items-center gap-6 opacity-50">
                  <div className="bg-black w-14 h-14 rounded-2xl flex flex-col items-center justify-center border border-white/5">
                    <span className="text-[8px] font-black text-zinc-500 uppercase">JUN</span>
                    <span className="text-xl font-black text-white oswald italic">08</span>
                  </div>
                  <div className="flex-grow">
                    <h4 className="text-sm font-black text-white uppercase">GP Coronación Invierno</h4>
                    <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">Kartódromo de Zárate</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* TECHNICAL DATA */}
          <div className="bg-zinc-900 border border-white/5 rounded-[3rem] p-10">
            <h3 className="text-xl font-black oswald uppercase text-white italic mb-8 flex items-center gap-3">
              <Zap className="text-yellow-400" /> Telemetría y Equipamiento
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="space-y-1">
                <p className="text-[8px] font-black text-zinc-500 uppercase tracking-widest">Transponder ID</p>
                <p className="text-white font-mono text-sm">{pilot.transponderId}</p>
              </div>
              <div className="space-y-1">
                <p className="text-[8px] font-black text-zinc-500 uppercase tracking-widest">Puntos Conducta</p>
                <p className={`font-black oswald text-xl italic ${pilot.conductPoints > 7 ? 'text-emerald-500' : 'text-red-500'}`}>{pilot.conductPoints}/10</p>
              </div>
              <div className="space-y-1">
                <p className="text-[8px] font-black text-zinc-500 uppercase tracking-widest">Grupo de Sangre</p>
                <p className="text-white font-black oswald text-xl italic">{pilot.bloodType || 'A+'}</p>
              </div>
              <div className="space-y-1">
                <p className="text-[8px] font-black text-zinc-500 uppercase tracking-widest">Última Actualización</p>
                <p className="text-zinc-400 text-[10px] font-bold uppercase">{pilot.lastUpdated}</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default PilotDashboard;
