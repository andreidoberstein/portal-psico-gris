"use client";

import React, { useState, useEffect } from "react";
import { 
  Save, 
  Lock, 
  CheckCircle, 
  Clock, 
  Sparkles,
  Smile,
  Activity,
  Brain,
  Zap,
  ScrollText,
  History
} from "lucide-react";
import { ClinicalSession, recordsService } from "@/lib/records";
import TipTapEditor from "./TipTapEditor";

interface SessionEditorProps {
  session: ClinicalSession;
  onUpdate: (updatedSession: ClinicalSession) => void;
  onFinalize: () => void;
}

export default function SessionEditor({ session, onUpdate, onFinalize }: SessionEditorProps) {
  const [formData, setFormData] = useState<Partial<ClinicalSession>>(session);
  const [savingStatus, setSavingStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  
  useEffect(() => {
    setFormData(session);
    setSavingStatus('idle');
  }, [session.id]);

  const isFinalized = session.status === 'FINALIZED';

  useEffect(() => {
    if (isFinalized) return;
    
    const hasChanges = 
      formData.complaint !== session.complaint ||
      formData.content !== session.content ||
      formData.mood !== session.mood ||
      formData.behavior !== session.behavior ||
      formData.cognition !== session.cognition ||
      formData.interventions !== session.interventions ||
      formData.therapeuticPlan !== session.therapeuticPlan;

    if (!hasChanges) return;

    const handler = setTimeout(async () => {
      setSavingStatus('saving');
      try {
        const updated = await recordsService.updateSession(session.id, formData);
        onUpdate(updated);
        setSavingStatus('saved');
        setTimeout(() => setSavingStatus('idle'), 2000);
      } catch (err) {
        console.error("Erro no autosave:", err);
      }
    }, 2000);

    return () => clearTimeout(handler);
  }, [formData, session.id, isFinalized, onUpdate]);

  const handleChange = (field: keyof ClinicalSession, value: any) => {
    if (isFinalized) return;
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const moodIcons: Record<string, any> = {
    'ESTÁVEL': Smile,
    'EUTÍMICO': Activity,
    'ANSIOSO': Zap,
    'DEPRIMIDO': Clock,
    'IRRITÁVEL': Zap,
  };

  return (
    <div className="flex-1 bg-white h-full overflow-y-auto relative">
      {/* Header Fixo do Editor */}
      <div className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-taupe-dark/5 p-6 flex justify-between items-center">
        <div>
          <div className="flex items-center space-x-2 text-[10px] font-bold uppercase tracking-widest text-taupe-text/40 mb-1">
             <History size={12} />
             <span>Sessão de {new Date(session.date).toLocaleDateString('pt-BR')} • {session.duration} min</span>
          </div>
          <h2 className="text-xl font-serif font-bold text-taupe-dark">
            {session.medicalRecord?.patient.name}
          </h2>
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 text-[10px] font-bold uppercase tracking-widest">
            {savingStatus === 'saving' && <span className="text-taupe-text/30 animate-pulse">Salvando...</span>}
            {savingStatus === 'saved' && <span className="text-green-500/60 flex items-center"><CheckCircle size={12} className="mr-1" /> Salvo</span>}
            {isFinalized && <span className="text-taupe-dark/40 flex items-center"><Lock size={12} className="mr-1" /> Finalizado</span>}
          </div>

          {!isFinalized && (
            <button 
              onClick={onFinalize}
              className="px-4 py-2 bg-taupe-dark text-white text-[10px] font-bold uppercase tracking-widest rounded-xl hover:bg-taupe-light transition-all shadow-sm"
            >
              Finalizar Sessão
            </button>
          )}
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-12 space-y-12 pb-32">
        {/* Queixa Principal */}
        <section className="space-y-4">
          <div className="flex items-center space-x-2 text-taupe-dark/40">
             <ScrollText size={18} />
             <h3 className="text-xs font-bold uppercase tracking-[0.2em]">Queixa Principal</h3>
          </div>
          <input 
            type="text" 
            placeholder="Qual o tema central desta sessão?"
            value={formData.complaint || ""}
            onChange={(e) => handleChange('complaint', e.target.value)}
            disabled={isFinalized}
            className="w-full text-2xl font-serif font-medium text-taupe-dark placeholder:text-taupe-text/20 bg-transparent border-none focus:outline-none focus:ring-0"
          />
        </section>

        {/* Editor Principal */}
        <section className="min-h-[400px]">
           <TipTapEditor 
            content={formData.content || ""} 
            onChange={(html) => handleChange('content', html)}
            editable={!isFinalized}
           />
        </section>

        {/* Observações Clínicas Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-12 border-t border-taupe-dark/5">
          <div className="space-y-4">
            <div className="flex items-center space-x-2 text-taupe-dark/40">
               <Smile size={16} />
               <h3 className="text-[10px] font-bold uppercase tracking-widest">Estado de Humor</h3>
            </div>
            <select 
              value={formData.mood || ""}
              onChange={(e) => handleChange('mood', e.target.value)}
              disabled={isFinalized}
              className="w-full bg-cream/30 p-3 rounded-xl text-sm font-medium text-taupe-dark border-none focus:ring-1 focus:ring-taupe-light/30"
            >
              <option value="">Selecionar humor...</option>
              <option value="ESTÁVEL">Estável</option>
              <option value="EUTÍMICO">Eutímico</option>
              <option value="ANSIOSO">Ansioso</option>
              <option value="DEPRIMIDO">Deprimido</option>
              <option value="IRRITÁVEL">Irritável</option>
            </select>
          </div>

          <div className="space-y-4">
            <div className="flex items-center space-x-2 text-taupe-dark/40">
               <Brain size={16} />
               <h3 className="text-[10px] font-bold uppercase tracking-widest">Cognição / Comportamento</h3>
            </div>
            <textarea 
              placeholder="Observações sobre comportamento e processos cognitivos..."
              value={formData.behavior || ""}
              onChange={(e) => handleChange('behavior', e.target.value)}
              disabled={isFinalized}
              rows={3}
              className="w-full bg-cream/30 p-3 rounded-xl text-sm font-medium text-taupe-dark border-none focus:ring-1 focus:ring-taupe-light/30 resize-none"
            />
          </div>
        </section>

        {/* IA Assistant Placeholder */}
        <section className="bg-taupe-dark p-8 rounded-[2rem] text-white overflow-hidden relative group">
           <div className="absolute top-0 right-0 p-8 text-white/10 group-hover:text-white/20 transition-colors">
              <Sparkles size={100} strokeWidth={1} />
           </div>
           <div className="relative z-10">
              <div className="flex items-center space-x-2 mb-4">
                <Sparkles size={16} className="text-dusty-rose" />
                <h3 className="text-xs font-bold uppercase tracking-[0.2em]">Assistente Clínico IA</h3>
              </div>
              <p className="text-sm text-white/70 max-w-md leading-relaxed">
                Em breve você poderá gerar resumos automáticos e sugestões de plano terapêutico baseados no conteúdo desta sessão.
              </p>
              <button disabled className="mt-6 px-4 py-2 bg-white/10 rounded-full text-[10px] font-bold uppercase tracking-widest cursor-not-allowed border border-white/10 text-white/40">
                Gerar Insight Clínico
              </button>
           </div>
        </section>
      </div>
    </div>
  );
}
