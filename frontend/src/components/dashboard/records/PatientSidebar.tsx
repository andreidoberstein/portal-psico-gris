"use client";

import React, { useState, useEffect } from "react";
import { Search, User, Clock, ChevronRight } from "lucide-react";
import { patientsService, Patient } from "@/lib/patients";

interface PatientSidebarProps {
  onSelectPatient: (patientId: string) => void;
  activePatientId?: string;
}

export default function PatientSidebar({ onSelectPatient, activePatientId }: PatientSidebarProps) {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadPatients = async () => {
      try {
        const data = await patientsService.getAll();
        setPatients(data);
      } catch (err) {
        console.error("Erro ao carregar pacientes:", err);
      } finally {
        setLoading(false);
      }
    };
    loadPatients();
  }, []);

  const filteredPatients = patients.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="w-80 border-r border-taupe-dark/10 bg-white flex flex-col h-full overflow-hidden">
      <div className="p-4 border-b border-taupe-dark/5">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-taupe-text/40" />
          <input 
            type="text" 
            placeholder="Buscar paciente..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-cream/30 pl-10 pr-4 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-taupe-light/30 transition-all border border-transparent focus:border-taupe-light/20"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="p-8 text-center text-taupe-text/40 text-xs animate-pulse">Carregando...</div>
        ) : filteredPatients.length > 0 ? (
          <div className="p-2 space-y-1">
            {filteredPatients.map((patient) => (
              <button
                key={patient.id}
                onClick={() => onSelectPatient(patient.id)}
                className={`w-full text-left p-3 rounded-xl transition-all group flex items-start space-x-3 ${
                  activePatientId === patient.id 
                    ? 'bg-taupe-dark text-white shadow-md' 
                    : 'hover:bg-cream/40 text-taupe-dark'
                }`}
              >
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-sm shrink-0 transition-colors ${
                  activePatientId === patient.id ? 'bg-white/20' : 'bg-cream text-taupe-dark'
                }`}>
                  {patient.name[0]}
                </div>
                <div className="flex-1 min-w-0 pr-2">
                  <p className="font-bold text-sm truncate">{patient.name}</p>
                  <p className={`text-[10px] font-medium mt-0.5 truncate flex items-center ${
                    activePatientId === patient.id ? 'text-white/60' : 'text-taupe-text/40'
                  }`}>
                    <Clock size={10} className="mr-1" />
                    Ativo • {patient.servicePlan === 'WEEKLY' ? 'Semanal' : 'Quinzenal'}
                  </p>
                </div>
                <ChevronRight size={14} className={`mt-1 transition-transform group-hover:translate-x-0.5 ${
                   activePatientId === patient.id ? 'text-white/40' : 'text-taupe-text/20'
                }`} />
              </button>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center">
            <User size={32} className="mx-auto text-taupe-text/10 mb-3" />
            <p className="text-xs text-taupe-text/40">Nenhum paciente encontrado</p>
          </div>
        )}
      </div>
    </div>
  );
}
