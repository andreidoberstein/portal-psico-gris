import React from "react";
import { X, Calendar, MapPin, Mail, Phone, User, DollarSign, Clock, Activity, ArrowUpRight } from "lucide-react";
import { Appointment } from "@/lib/appointments";

type PatientDetails = {
  id: string;
  name: string;
  email: string | null;
  phone: string;
  city: string | null;
  state: string;
  age: number | null;
  serviceType: string;
  servicePlan: string;
  status: string;
  birthDate: string | null;
  createdAt: string;
  appointments: (Appointment & { status: string })[];
};

interface PatientDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient: PatientDetails | null;
}

export function PatientDetailsModal({ isOpen, onClose, patient }: PatientDetailsModalProps) {
  if (!isOpen || !patient) return null;

  const totalSessions = patient.appointments.length;
  const concludedSessions = patient.appointments.filter(a => a.status === 'DONE').length;
  const totalValue = patient.appointments
    .filter(a => a.status === 'DONE')
    .reduce((acc, curr) => acc + (curr.value || 0), 0);
  
  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-taupe-dark/40 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white rounded-[2.5rem] w-full max-w-4xl max-h-[90vh] shadow-2xl overflow-hidden border border-dusty-rose/20 flex flex-col scale-in-center transition-transform">
        {/* Header */}
        <div className="p-8 pb-4 flex justify-between items-start border-b border-dusty-rose/10">
          <div className="flex items-center space-x-6">
            <div className="w-20 h-20 rounded-3xl bg-dusty-rose/20 flex items-center justify-center text-taupe-dark font-serif font-bold text-3xl shadow-inner uppercase">
              {patient.name[0]}
            </div>
            <div>
              <div className="flex items-center space-x-3">
                <h2 className="text-3xl font-serif font-bold text-taupe-dark">{patient.name}</h2>
                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-sm ${
                  patient.status === 'ACTIVE' 
                    ? 'bg-green-100 text-green-700 border border-green-200' 
                    : 'bg-taupe-light/10 text-taupe-text/60 border border-taupe-light/20'
                }`}>
                  {patient.status === 'ACTIVE' ? 'Ativo' : 'Inativo'}
                </span>
              </div>
              <p className="text-taupe-text/60 mt-1 flex items-center">
                <MapPin size={14} className="mr-1" />
                {patient.city || 'Cidade não informada'} - {patient.state}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-taupe-text/40 hover:text-taupe-dark bg-cream/40 rounded-full transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 pt-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Column: Stats & Info */}
            <div className="lg:col-span-1 space-y-6">
              {/* Stats Cards */}
              <div className="grid grid-cols-1 gap-4">
                <div className="bg-taupe-dark text-white p-6 rounded-[2rem] shadow-lg relative overflow-hidden group">
                  <div className="relative z-10">
                    <p className="text-taupe-light text-xs font-bold uppercase tracking-widest opacity-80">Sessões Totais</p>
                    <h3 className="text-4xl font-serif font-bold mt-2">{totalSessions}</h3>
                    <p className="text-[10px] mt-2 opacity-70">{concludedSessions} concluídas</p>
                  </div>
                  <Activity size={80} className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform" />
                </div>

                <div className="bg-dusty-rose/30 p-6 rounded-[2.2rem] border border-dusty-rose/50">
                  <p className="text-taupe-dark/60 text-xs font-bold uppercase tracking-widest">Investimento Total</p>
                  <h3 className="text-2xl font-bold text-taupe-dark mt-2">{formatCurrency(totalValue)}</h3>
                  <div className="mt-4 flex items-center text-[10px] text-taupe-dark/50 font-bold uppercase tracking-tighter">
                    <DollarSign size={12} className="mr-1" />
                    Valor médio: {formatCurrency(totalSessions ? totalValue / totalSessions : 0)}
                  </div>
                </div>
              </div>

              {/* Personal Info List */}
              <div className="space-y-4 bg-cream/20 p-6 rounded-3xl border border-dusty-rose/10">
                <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-taupe-dark/40 mb-2">Informações Base</h4>
                
                <div className="flex items-center space-x-3 text-taupe-dark">
                  <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm">
                    <User size={14} className="text-taupe-light" />
                  </div>
                  <span className="text-sm font-medium">{patient.age || '--'} anos</span>
                </div>

                {patient.birthDate && (
                  <div className="flex items-center space-x-3 text-taupe-dark">
                    <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm">
                      <Calendar size={14} className="text-pink-400" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] text-taupe-dark/40 uppercase font-bold tracking-tighter">Nascimento</span>
                      <span className="text-sm font-medium">{formatDate(patient.birthDate)}</span>
                    </div>
                  </div>
                )}

                <div className="flex items-center space-x-3 text-taupe-dark">
                  <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm">
                    <Phone size={14} className="text-taupe-light" />
                  </div>
                  <span className="text-sm font-medium">{patient.phone}</span>
                </div>

                <div className="flex items-center space-x-3 text-taupe-dark">
                  <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm">
                    <Mail size={14} className="text-taupe-light" />
                  </div>
                  <span className="text-sm font-medium truncate max-w-[150px]">{patient.email || 'Nenhum e-mail'}</span>
                </div>

                <div className="flex items-center space-x-3 text-taupe-dark">
                  <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm">
                    <Calendar size={14} className="text-taupe-light" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-taupe-dark/40 uppercase font-bold tracking-tighter">Membro desde</span>
                    <span className="text-sm font-medium">{formatDate(patient.createdAt)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Sessions History */}
            <div className="lg:col-span-2 space-y-6">
              <div className="flex justify-between items-center">
                <h4 className="text-lg font-serif font-bold text-taupe-dark flex items-center">
                  <Clock className="mr-2 text-taupe-light" size={20} />
                  Histórico de Sessões
                </h4>
                <span className="text-[10px] font-bold text-taupe-text/40 uppercase tracking-widest">{totalSessions} Agendamentos</span>
              </div>

              <div className="space-y-3 pr-2">
                {patient.appointments.length === 0 ? (
                  <div className="text-center py-20 bg-cream/10 rounded-3xl border border-dashed border-dusty-rose/30">
                    <p className="text-taupe-text/40 italic">Nenhum histórico encontrado para este paciente.</p>
                  </div>
                ) : (
                  patient.appointments.map((appt) => (
                    <div key={appt.id} className="group flex items-center justify-between p-5 bg-white rounded-2xl border border-dusty-rose/10 hover:border-dusty-rose/30 hover:shadow-md transition-all">
                      <div className="flex items-center space-x-4">
                        <div className={`w-2 h-10 rounded-full ${
                          appt.status === 'DONE' ? 'bg-green-400' : 
                          appt.status === 'CANCELLED' ? 'bg-red-400' : 'bg-taupe-light/30'
                        }`} />
                        <div>
                          <p className="font-bold text-taupe-dark text-sm leading-none mb-1">
                            Sessão {appt.type === 'COUPLE' ? 'de Casal' : appt.type === 'EVALUATION' ? 'de Avaliação' : 'Individual'}
                          </p>
                          <p className="text-[11px] text-taupe-text/50 font-medium">
                            {formatDate(appt.date)} às {new Date(appt.date).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="text-right flex flex-col items-end">
                            <span className="text-xs font-bold text-taupe-dark">{formatCurrency(appt.value || 0)}</span>
                            <span className={`text-[9px] font-bold uppercase tracking-widest ${
                              appt.status === 'DONE' ? 'text-green-600' : 
                              appt.status === 'CANCELLED' ? 'text-red-500' : 'text-taupe-text/40'
                            }`}>
                                {appt.status === 'DONE' ? 'Concluída' : 
                                 appt.status === 'CANCELLED' ? 'Cancelada' : 'Agendada'}
                            </span>
                        </div>
                        <div className="p-2 rounded-xl bg-cream/40 opacity-0 group-hover:opacity-100 transition-opacity">
                            <ArrowUpRight size={16} className="text-taupe-dark" />
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
        
        {/* Footer actions */}
        <div className="p-6 bg-cream/20 border-t border-dusty-rose/10 flex justify-end">
            <button 
                onClick={onClose}
                className="px-8 py-3 bg-taupe-dark text-white rounded-xl font-bold text-sm shadow-md hover:bg-taupe-light transition-all active:scale-95"
            >
                Fechar Prontuário
            </button>
        </div>
      </div>
    </div>
  );
}
