"use client";

import React from "react";
import { Plus, Calendar, FileText, CheckCircle2, Clock } from "lucide-react";
import { ClinicalSession } from "@/lib/records";

interface SessionTimelineProps {
  sessions: ClinicalSession[];
  activeSessionId?: string;
  onSelectSession: (sessionId: string) => void;
  onCreateSession: () => void;
  loading?: boolean;
}

export default function SessionTimeline({ 
  sessions, 
  activeSessionId, 
  onSelectSession, 
  onCreateSession,
  loading 
}: SessionTimelineProps) {
  return (
    <div className="w-72 border-r border-taupe-dark/10 bg-cream/10 flex flex-col h-full overflow-hidden">
      <div className="p-4 border-b border-taupe-dark/5 flex justify-between items-center bg-white/50">
        <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-taupe-text/50">Histórico</h3>
        <button 
          onClick={onCreateSession}
          className="p-1.5 bg-taupe-dark text-white rounded-lg hover:bg-taupe-light transition-colors shadow-sm cursor-pointer"
          title="Nova Sessão (N)"
        >
          <Plus size={14} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="p-8 space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-16 bg-taupe-dark/5 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : sessions.length > 0 ? (
          <div className="p-2 space-y-1">
            {sessions.map((session) => (
              <button
                key={session.id}
                onClick={() => onSelectSession(session.id)}
                className={`w-full text-left p-3 rounded-xl transition-all group relative ${
                  activeSessionId === session.id 
                    ? 'bg-white text-taupe-dark shadow-sm border border-dusty-rose/20' 
                    : 'hover:bg-white/60 text-taupe-text/70'
                }`}
              >
                <div className="flex justify-between items-start mb-1">
                  <div className="flex items-center space-x-1.5">
                    <Calendar size={12} className="text-taupe-text/30" />
                    <span className="text-[11px] font-bold">
                      {new Date(session.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' })}
                    </span>
                  </div>
                  {session.status === 'FINALIZED' ? (
                    <CheckCircle2 size={12} className="text-green-500/60" />
                  ) : (
                    <Clock size={12} className="text-orange-400/60" />
                  )}
                </div>
                <p className={`text-[10px] line-clamp-2 leading-relaxed font-medium ${
                   activeSessionId === session.id ? 'text-taupe-text' : 'text-taupe-text/40'
                }`}>
                  {session.complaint || "Sem queixa principal registrada..."}
                </p>
                {activeSessionId === session.id && (
                  <div className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-dusty-rose rounded-r-full" />
                )}
              </button>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center mt-10">
            <FileText size={32} className="mx-auto text-taupe-text/10 mb-3" />
            <p className="text-[10px] font-bold uppercase tracking-widest text-taupe-text/30 mb-4">Nenhuma sessão</p>
            <button 
              onClick={onCreateSession}
              className="text-[10px] font-bold uppercase bg-taupe-dark text-white px-4 py-2 rounded-lg hover:bg-taupe-light transition-all"
            >
              Iniciar Prontuário
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
