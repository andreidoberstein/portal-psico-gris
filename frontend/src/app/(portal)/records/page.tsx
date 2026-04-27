"use client";

import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import PatientSidebar from "@/components/dashboard/records/PatientSidebar";
import SessionTimeline from "@/components/dashboard/records/SessionTimeline";
import SessionEditor from "@/components/dashboard/records/SessionEditor";
import { MedicalRecord, ClinicalSession, recordsService } from "@/lib/records";
import { Loader2, UserPlus, Search } from "lucide-react";

export default function RecordsPage() {
  const searchParams = useSearchParams();
  const initialPatientId = searchParams.get('patientId');
  
  const [activePatientId, setActivePatientId] = useState<string | null>(initialPatientId);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  
  const [record, setRecord] = useState<MedicalRecord | null>(null);
  const [activeSession, setActiveSession] = useState<ClinicalSession | null>(null);
  
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [loadingSession, setLoadingSession] = useState(false);

  // Load Patient History (Record + Sessions)
  const loadPatientHistory = useCallback(async (patientId: string) => {
    setLoadingHistory(true);
    try {
      const data = await recordsService.getByPatient(patientId);
      setRecord(data);
      // Auto-select latest session if none selected
      if (data.sessions.length > 0 && !activeSessionId) {
        setActiveSessionId(data.sessions[0].id);
      }
    } catch (err) {
      console.error("Erro ao carregar prontuário:", err);
    } finally {
      setLoadingHistory(false);
    }
  }, [activeSessionId]);

  useEffect(() => {
    if (activePatientId) {
      loadPatientHistory(activePatientId);
    }
  }, [activePatientId, loadPatientHistory]);

  // Load Specific Session
  const loadSession = useCallback(async (sessionId: string) => {
    setLoadingSession(true);
    try {
      const data = await recordsService.getSession(sessionId);
      setActiveSession(data);
    } catch (err) {
      console.error("Erro ao carregar sessão:", err);
    } finally {
      setLoadingSession(false);
    }
  }, []);

  useEffect(() => {
    if (activeSessionId) {
      loadSession(activeSessionId);
    } else {
      setActiveSession(null);
    }
  }, [activeSessionId, loadSession]);

  const handleCreateSession = async () => {
    if (!record) return;
    try {
      const newSession = await recordsService.createSession(record.id);
      setRecord(prev => prev ? ({
        ...prev,
        sessions: [newSession, ...prev.sessions]
      }) : null);
      setActiveSessionId(newSession.id);
    } catch (err) {
      console.error("Erro ao criar sessão:", err);
    }
  };

  const handleSessionUpdate = (updated: ClinicalSession) => {
    setActiveSession(updated);
    // Update history list item if necessary (e.g. preview text)
    setRecord(prev => prev ? ({
      ...prev,
      sessions: prev.sessions.map(s => s.id === updated.id ? updated : s)
    }) : null);
  };

  const handleFinalize = async () => {
    if (!activeSessionId) return;
    if (!confirm("Deseja finalizar esta sessão? O registro será bloqueado para edições futuras.")) return;
    
    try {
      const finalized = await recordsService.finalizeSession(activeSessionId);
      handleSessionUpdate(finalized);
    } catch (err) {
      console.error("Erro ao finalizar sessão:", err);
    }
  };

  return (
    <div className="flex bg-cream/10 border border-taupe-dark/10 rounded-[2.5rem] overflow-hidden shadow-2xl h-[calc(100vh-140px)]">
      {/* Col 1: Patients Sidebar */}
      <PatientSidebar 
        onSelectPatient={(id) => {
           if (id !== activePatientId) {
              setActivePatientId(id);
              setActiveSessionId(null);
              setActiveSession(null);
              setRecord(null);
           }
        }} 
        activePatientId={activePatientId || undefined} 
      />

      {/* Col 2: Sessions Timeline */}
      {activePatientId ? (
         <SessionTimeline 
            sessions={record?.sessions || []}
            activeSessionId={activeSessionId || undefined}
            onSelectSession={setActiveSessionId}
            onCreateSession={handleCreateSession}
            loading={loadingHistory}
         />
      ) : (
        <div className="w-72 border-r border-taupe-dark/10 bg-cream/5 flex flex-col items-center justify-center p-8 text-center">
            <Search size={32} className="text-taupe-text/10 mb-4" />
            <p className="text-[10px] font-bold uppercase tracking-widest text-taupe-text/30">Selecione um paciente para ver o histórico</p>
        </div>
      )}

      {/* Col 3: Editor */}
      <div className="flex-1 flex flex-col bg-white overflow-hidden">
        {loadingSession ? (
          <div className="flex-1 flex items-center justify-center text-taupe-dark/40">
            <Loader2 className="animate-spin mr-3" />
            <span className="text-sm font-medium">Carregando registro clínico...</span>
          </div>
        ) : activeSession ? (
          <SessionEditor 
            session={activeSession}
            onUpdate={handleSessionUpdate}
            onFinalize={handleFinalize}
          />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center bg-white">
            <div className="w-20 h-20 bg-cream rounded-full flex items-center justify-center mb-6 text-taupe-dark/20">
               <UserPlus size={40} />
            </div>
            <h3 className="text-xl font-serif font-bold text-taupe-dark mb-2">Prontuário Digital</h3>
            <p className="text-sm text-taupe-text/50 max-w-sm leading-relaxed mb-8">
              Selecione uma sessão na timeline ou inicie uma nova evolução clínica para este paciente.
            </p>
            {!activeSessionId && record && (
              <button 
                onClick={handleCreateSession}
                className="px-6 py-3 bg-taupe-dark text-white rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-taupe-light transition-all shadow-lg"
              >
                + Nova Sessão Clínica
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
