"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { 
  Users, 
  Calendar, 
  CircleDollarSign,
  TrendingUp,
  Clock,
  Loader2,
  Sparkles,
  ArrowRight,
  AlertCircle,
  FileText,
  DollarSign,
  Plus,
  Trash2,
  CheckCircle2,
  Edit3,
  Save,
  X
} from "lucide-react";
import { fetchApi } from "@/lib/api";

type KPIBalde = {
  today: number;
  week: number;
  month: number;
};

type DashboardMetrics = {
  kpis: {
    appointments: KPIBalde;
    revenue: KPIBalde;
    hours: KPIBalde;
    pending: { today: number; total: number };
  };
  pendingActions: {
    sessions: number;
    payments: number;
  };
  monthlyRevenue: {
    amount: number;
    goal: number;
  };
  quote: string;
  upcomingAppointments: {
    id: string;
    patientId: string;
    time: string;
    patientName: string;
    typeLabel: string;
    duration: string;
  }[];
  upcomingBirthdays: {
    id: string;
    name: string;
    date: string;
    day: number;
  }[];
};

type QuickNote = {
  id: string;
  content: string;
  createdAt: string;
};

export default function DashboardHome() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Quick Notes State
  const [notes, setNotes] = useState<QuickNote[]>([]);
  const [newNote, setNewNote] = useState("");
  
  // Focus State
  const [focus, setFocus] = useState("");
  const [isEditingFocus, setIsEditingFocus] = useState(false);
  const [focusInputValue, setFocusInputValue] = useState("");

  const loadData = useCallback(async () => {
    try {
      const [m, n, f] = await Promise.all([
        fetchApi("/dashboard/metrics"),
        fetchApi("/quick-notes"),
        fetchApi("/daily-focus/today")
      ]);
      setMetrics(m);
      setNotes(n);
      setFocus(f?.content || "");
      setFocusInputValue(f?.content || "");
    } catch (error) {
      console.error("Erro ao carregar dashboard:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Quick Notes Actions
  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    try {
      const note = await fetchApi("/quick-notes", {
        method: "POST",
        body: JSON.stringify({ content: newNote })
      });
      setNotes([note, ...notes]);
      setNewNote("");
    } catch (err) { console.error(err); }
  };

  const handleDeleteNote = async (id: string) => {
    try {
      await fetchApi(`/quick-notes/${id}`, { method: "DELETE" });
      setNotes(notes.filter(n => n.id !== id));
    } catch (err) { console.error(err); }
  };

  // Focus Actions
  const handleSaveFocus = async () => {
    try {
      const updated = await fetchApi("/daily-focus", {
        method: "POST",
        body: JSON.stringify({ content: focusInputValue })
      });
      setFocus(updated.content);
      setIsEditingFocus(false);
    } catch (err) { console.error(err); }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-taupe-dark/60">
        <Loader2 className="animate-spin mb-4" size={40} />
        <p className="font-medium animate-pulse">Sincronizando ambiente clínico...</p>
      </div>
    );
  }

  if (!metrics) return null;

  const currentHour = new Date().getHours();
  const greeting = currentHour < 12 ? "Bom dia" : currentHour < 18 ? "Boa tarde" : "Boa noite";

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-700 pb-12">
      
      {/* 1. Topo Minimalista */}
      <div className="flex justify-between items-center px-2">
         <div className="space-y-1">
            <h1 className="text-3xl font-serif font-bold text-taupe-dark tracking-tight">
              {greeting}, Gris.
            </h1>
            <p className="text-[10px] font-bold uppercase tracking-widest text-taupe-text/40">
              {new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
            </p>
         </div>
      </div>

      {/* 2. KPI Bar (Elite SaaS Style) */}
      <div className="bg-white border border-dusty-rose/10 rounded-2xl shadow-sm p-3 grid grid-cols-2 md:grid-cols-4 gap-4">
         <div className="flex flex-col border-r border-taupe-dark/5 px-4">
            <span className="text-[8px] font-bold uppercase tracking-widest text-taupe-text/40 mb-1">Atendimentos (H|S|M)</span>
            <div className="flex items-baseline space-x-1">
               <span className="text-lg font-bold text-taupe-dark">{metrics.kpis.appointments.today}</span>
               <span className="text-[10px] text-taupe-text/30">/ {metrics.kpis.appointments.week}</span>
               <span className="text-[10px] text-taupe-text/20">/ {metrics.kpis.appointments.month}</span>
            </div>
         </div>
         <div className="flex flex-col border-r border-taupe-dark/5 px-4">
            <span className="text-[8px] font-bold uppercase tracking-widest text-taupe-text/40 mb-1">Faturado (H|S|M)</span>
            <div className="flex items-baseline space-x-1">
               <span className="text-lg font-bold text-taupe-dark">R${metrics.kpis.revenue.today.toLocaleString()}</span>
               <span className="text-[10px] text-taupe-text/30">/ {metrics.kpis.revenue.week.toLocaleString()}</span>
            </div>
         </div>
         <div className="flex flex-col border-r border-taupe-dark/5 px-4">
            <span className="text-[8px] font-bold uppercase tracking-widest text-taupe-text/40 mb-1">Horas Clínicas (H|S|M)</span>
            <div className="flex items-baseline space-x-1">
               <span className="text-lg font-bold text-taupe-dark">{metrics.kpis.hours.today.toFixed(1)}h</span>
               <span className="text-[10px] text-taupe-text/30">/ {metrics.kpis.hours.week.toFixed(1)}h</span>
            </div>
         </div>
         <div className="flex flex-col px-4">
            <span className="text-[8px] font-bold uppercase tracking-widest text-taupe-text/40 mb-1">Pendências Totais</span>
            <div className="flex items-center space-x-2">
               <span className="text-lg font-bold text-orange-600">{metrics.kpis.pending.total}</span>
               <AlertCircle size={10} className="text-orange-500" />
            </div>
         </div>
      </div>

      {/* 3. Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Lado Esquerdo (Focus + Agenda) */}
        <div className="lg:col-span-8 space-y-8">
           
           {/* Focus Card (Hybrid) */}
           <div className="bg-cream/40 rounded-3xl p-8 border border-dusty-rose/10 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <Sparkles size={100} />
              </div>
              <div className="relative z-10 flex flex-col h-full">
                 <div className="flex items-center justify-between mb-4">
                    <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-taupe-text/60">Foco e Prioridades</h3>
                    <button onClick={() => setIsEditingFocus(!isEditingFocus)} className="text-taupe-dark/40 hover:text-taupe-dark transition-colors">
                       <Edit3 size={14} />
                    </button>
                 </div>
                 
                 {isEditingFocus ? (
                   <div className="space-y-4">
                      <textarea 
                        value={focusInputValue}
                        onChange={(e) => setFocusInputValue(e.target.value)}
                        className="w-full bg-white/60 p-4 rounded-xl border border-dusty-rose/20 text-taupe-dark text-sm focus:outline-none focus:ring-2 focus:ring-taupe-light/30 h-24"
                        placeholder="Quais suas prioridades para hoje?"
                      />
                      <div className="flex space-x-2">
                        <button onClick={handleSaveFocus} className="bg-taupe-dark text-white px-4 py-2 rounded-lg text-[10px] font-bold uppercase flex items-center space-x-2">
                           <Save size={12} />
                           <span>Salvar</span>
                        </button>
                        <button onClick={() => setIsEditingFocus(false)} className="text-taupe-text/40 px-2 text-[10px] font-bold uppercase">Cancelar</button>
                      </div>
                   </div>
                 ) : (
                   <div className="space-y-4">
                      <p className="text-xl font-serif text-taupe-dark leading-relaxed">
                        {focus || "O que você pretende conquistar hoje?"}
                      </p>
                      <div className="flex items-center space-x-4 pt-2">
                         <div className="flex items-center space-x-2 text-[10px] font-bold text-taupe-text/50">
                            <Calendar size={12} />
                            <span>{metrics.todaysAppointments.count} atendimentos</span>
                         </div>
                         <div className="flex items-center space-x-2 text-[10px] font-bold text-taupe-text/50">
                            <AlertCircle size={12} />
                            <span>{metrics.pendingActions.sessions} evoluções pendentes</span>
                         </div>
                      </div>
                   </div>
                 )}
              </div>
           </div>

           {/* Agenda do Dia */}
           <div className="space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-taupe-text/40 ml-2">Agenda do Dia</h3>
              <div className="space-y-3">
                 {metrics.upcomingAppointments.map((app) => (
                   <div key={app.id} className="bg-white p-5 rounded-2xl border border-dusty-rose/10 flex items-center justify-between hover:shadow-lg transition-all duration-300">
                      <div className="flex items-center space-x-6">
                         <div className="text-center w-14">
                            <span className="block text-lg font-bold text-taupe-dark">{app.time}</span>
                            <span className="text-[9px] font-medium text-taupe-text/40">{app.duration}</span>
                         </div>
                         <div className="w-px h-10 bg-dusty-rose/10"></div>
                         <div>
                            <h4 className="font-serif font-bold text-taupe-dark">{app.patientName}</h4>
                            <p className="text-[10px] text-taupe-text/50 font-medium">{app.typeLabel}</p>
                         </div>
                      </div>
                      <Link 
                        href={`/records?patientId=${app.patientId}`}
                        className="bg-taupe-dark text-white hover:bg-taupe-light px-4 py-2 rounded-xl text-[9px] font-bold uppercase tracking-widest transition-all"
                      >
                        Iniciar Prontuário
                      </Link>
                   </div>
                 ))}
              </div>
           </div>
        </div>

        {/* Lado Direito (Pensamento + Notas) */}
        <div className="lg:col-span-4 space-y-8">
           
           {/* Radar de Pendências Críticas */}
           <div className="bg-white p-6 rounded-[2rem] border border-dusty-rose/20 space-y-6">
              <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-taupe-text/40">Pendências Críticas</h3>
              <div className="space-y-3">
                 <div className="flex items-center justify-between p-3 bg-red-50/50 rounded-xl border border-red-100">
                    <div className="flex items-center space-x-3">
                       <FileText size={16} className="text-red-600" />
                       <span className="text-xs font-bold text-red-900">{metrics.pendingActions.sessions} Prontuários</span>
                    </div>
                    <ArrowRight size={14} className="text-red-300" />
                 </div>
                 <div className="flex items-center justify-between p-3 bg-orange-50/50 rounded-xl border border-orange-100">
                    <div className="flex items-center space-x-3">
                       <DollarSign size={16} className="text-orange-600" />
                       <span className="text-xs font-bold text-orange-900">{metrics.pendingActions.payments} Pagamentos</span>
                    </div>
                    <ArrowRight size={14} className="text-orange-300" />
                 </div>
              </div>
              
              {/* Performance Mini Bar */}
              <div className="pt-4 border-t border-dusty-rose/10 space-y-2">
                 <div className="flex justify-between text-[9px] font-bold uppercase text-taupe-text/40">
                    <span>Performance Mensal</span>
                    <span>{Math.min(((metrics.monthlyRevenue?.amount || 0) / ((metrics.monthlyRevenue?.goal || 0) || 1)) * 100, 100).toFixed(0)}%</span>
                 </div>
                 <div className="h-1.5 w-full bg-cream rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-taupe-dark transition-all duration-1000"
                      style={{ width: `${Math.min(((metrics.monthlyRevenue?.amount || 0) / ((metrics.monthlyRevenue?.goal || 0) || 1)) * 100, 100)}%` }}
                    ></div>
                 </div>
              </div>
           </div>

           {/* Quick Notes (Sincronizado) */}
           <div className="bg-white p-6 rounded-[2rem] border border-dusty-rose/20 space-y-4">
              <div className="flex justify-between items-center">
                 <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-taupe-text/40">Notas Rápidas</h3>
                 <Clock size={12} className="text-taupe-dark/20" />
              </div>
              <form onSubmit={handleAddNote} className="relative">
                 <input 
                    type="text" 
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Algo para lembrar?"
                    className="w-full bg-cream/30 text-xs p-3 pr-10 rounded-xl border border-dusty-rose/10 focus:outline-none focus:ring-1 focus:ring-taupe-light/30"
                 />
                 <button type="submit" className="absolute right-2 top-2 text-taupe-dark hover:text-taupe-light">
                   <Plus size={18} />
                 </button>
              </form>
              <div className="space-y-2">
                 {notes.map(note => (
                   <div key={note.id} className="group flex items-start justify-between p-3 hover:bg-cream/20 rounded-xl transition-colors">
                      <p className="text-xs text-taupe-text leading-tight">{note.content}</p>
                      <button onClick={() => handleDeleteNote(note.id)} className="opacity-0 group-hover:opacity-100 text-taupe-text/30 hover:text-red-500 transition-all">
                        <X size={12} />
                      </button>
                   </div>
                 ))}
                 {notes.length === 0 && (
                   <div className="text-center py-4 border border-dashed border-taupe-dark/10 rounded-xl">
                      <p className="text-[10px] font-bold uppercase text-taupe-text/20">Sem rascunhos</p>
                   </div>
                 )}
              </div>
            </div>
            
            {/* Aniversariantes do Mês */}
            <div className="bg-white p-6 rounded-[2rem] border border-dusty-rose/20 space-y-4">
               <div className="flex justify-between items-center">
                  <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-taupe-text/40">Aniversariantes do Mês</h3>
                  <Calendar size={12} className="text-pink-400" />
               </div>
               <div className="space-y-3">
                  {metrics.upcomingBirthdays?.map(bday => (
                    <div key={bday.id} className="flex items-center justify-between p-3 bg-pink-50/30 rounded-xl border border-pink-100/50">
                       <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 rounded-full bg-pink-100 flex items-center justify-center text-[10px] font-bold text-pink-600">
                             {bday.day}
                          </div>
                          <span className="text-xs font-bold text-taupe-dark">{bday.name}</span>
                       </div>
                       <div className="text-pink-500">
                          <Sparkles size={14} />
                       </div>
                    </div>
                  ))}
                  {(!metrics.upcomingBirthdays || metrics.upcomingBirthdays.length === 0) && (
                    <div className="text-center py-4 border border-dashed border-taupe-dark/10 rounded-xl">
                       <p className="text-[10px] font-bold uppercase text-taupe-text/20">Sem aniversariantes</p>
                    </div>
                  )}
               </div>
            </div>

           {/* Insight do Dia (Acolhida) */}
           <div className="bg-taupe-dark p-8 rounded-[2rem] shadow-xl text-white relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-bl-full group-hover:scale-110 transition-transform"></div>
              <div className="relative z-10 italic font-serif text-sm leading-relaxed text-cream/90">
                 "{metrics.quote}"
              </div>
           </div>

        </div>
      </div>
    </div>
  );
}
