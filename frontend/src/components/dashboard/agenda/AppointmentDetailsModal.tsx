import React, { useState } from "react";
import { X, Calendar, Clock, User, FileText, CheckCircle2, XCircle, Trash2, Pencil, MapPin, CircleDollarSign } from "lucide-react";
import { appointmentsService, Appointment } from "@/lib/appointments";

interface AppointmentDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpdate: (appt: Appointment) => void;
  onDelete: (id: string) => void;
  onEdit: (appt: Appointment) => void;
  appointment: Appointment | null;
}

export function AppointmentDetailsModal({
  isOpen,
  onClose,
  onUpdate,
  onDelete,
  onEdit,
  appointment,
}: AppointmentDetailsModalProps) {
  const [loading, setLoading] = useState(false);

  if (!isOpen || !appointment) return null;

  const handleUpdateStatus = async (status: string) => {
    setLoading(true);
    try {
      const updated = await appointmentsService.update(appointment.id, { status });
      onUpdate(updated);
      onClose();
    } catch (err) {
      console.error("Erro ao atualizar status:", err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'CONFIRMED': return <span className="bg-green-50 text-green-700 border border-green-200 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-sm">Confirmado</span>;
      case 'DONE': return <span className="bg-taupe-dark text-cream border border-taupe-dark px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-sm">Concluído</span>;
      case 'CANCELLED': return <span className="bg-red-50 text-red-600 border border-red-200 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-sm">Cancelado</span>;
      default: return <span className="bg-cream text-taupe-text/60 border border-dusty-rose/20 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-sm">Agendado</span>;
    }
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' });
  };

  const formatTime = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-taupe-dark/40 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white rounded-[2.5rem] w-full max-w-md shadow-2xl overflow-hidden border border-dusty-rose/20 scale-in-center transition-transform">
        <div className="p-10">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h3 className="text-2xl font-serif font-bold text-taupe-dark">Detalhes da Agenda</h3>
              <p className="text-taupe-text/60 text-sm mt-1">Gerencie a sessão do paciente.</p>
            </div>
            <button 
              onClick={onClose}
              className="p-2 text-taupe-text/40 hover:text-taupe-dark bg-cream/40 rounded-full transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          <div className="space-y-6">
            <div className="flex items-center space-x-5 p-5 bg-cream/20 rounded-3xl border border-dusty-rose/10">
              <div className="w-16 h-16 rounded-2xl bg-dusty-rose/20 flex items-center justify-center text-taupe-dark font-serif font-bold text-2xl shadow-inner">
                {appointment.patient?.name?.[0] || 'P'}
              </div>
              <div>
                <span className="block text-xl font-bold text-taupe-dark leading-tight">{appointment.patient?.name}</span>
                <span className="text-xs font-bold text-taupe-text/40 uppercase tracking-widest">{appointment.type}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center space-x-3 text-taupe-text/70">
                <Calendar size={18} className="text-taupe-light" />
                <span className="text-sm font-medium capitalize">{formatDate(appointment.date)}</span>
              </div>
              <div className="flex items-center space-x-3 text-taupe-text/70">
                <Clock size={18} className="text-taupe-light" />
                <span className="text-sm font-medium">{formatTime(appointment.date)} às {new Date(new Date(appointment.date).getTime() + appointment.duration * 60000).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
            </div>

            <div className="flex items-center space-x-3 p-4 bg-taupe-dark/5 rounded-2xl border border-taupe-dark/10">
              <CircleDollarSign size={18} className="text-taupe-dark" />
              <div className="flex flex-col">
                <span className="text-[10px] font-bold uppercase tracking-widest text-taupe-dark/50">Valor da Sessão</span>
                <span className="text-sm font-bold text-taupe-dark">
                  {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(appointment.value || 0)}
                </span>
              </div>
            </div>

            {appointment.description && (
              <div className="bg-cream/10 p-5 rounded-2xl border border-dusty-rose/5">
                <div className="flex items-center space-x-2 text-taupe-dark/60 mb-2">
                  <FileText size={16} />
                  <span className="text-xs font-bold uppercase tracking-widest">Observações</span>
                </div>
                <p className="text-sm text-taupe-text/80 leading-relaxed italic">
                  "{appointment.description}"
                </p>
              </div>
            )}

            <div className="flex items-center justify-between py-2">
              <span className="text-xs font-bold uppercase tracking-widest text-taupe-dark/40">Status Atual</span>
              {getStatusBadge(appointment.status)}
            </div>

            <div className="pt-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={() => handleUpdateStatus('DONE')}
                  disabled={loading}
                  className="flex items-center justify-center space-x-2 w-full py-3 rounded-xl bg-taupe-dark text-cream font-bold text-xs hover:bg-taupe-light transition-all shadow-md group"
                >
                  <CheckCircle2 size={16} className="group-hover:scale-110 transition-transform" />
                  <span>Finalizar</span>
                </button>
                <button 
                  onClick={() => handleUpdateStatus('CANCELLED')}
                  disabled={loading}
                  className="flex items-center justify-center space-x-2 w-full py-3 rounded-xl border border-red-100 bg-red-50 text-red-600 font-bold text-xs hover:bg-red-100 transition-all font-bold group"
                >
                  <XCircle size={16} className="group-hover:scale-110 transition-transform" />
                  <span>Cancelar</span>
                </button>
              </div>
              
              <div className="flex gap-3">
                <button 
                  onClick={() => onEdit(appointment)}
                  className="flex-1 flex items-center justify-center space-x-2 py-3 rounded-xl border border-taupe-dark/10 text-taupe-dark/70 font-bold text-xs hover:bg-cream transition-all"
                >
                  <Pencil size={16} />
                  <span>Editar</span>
                </button>
                <button 
                  onClick={() => {
                    if (confirm("Deseja realmente excluir este agendamento?")) {
                      onDelete(appointment.id);
                      onClose();
                    }
                  }}
                  className="flex-1 flex items-center justify-center space-x-2 py-3 rounded-xl border border-red-100 text-red-400 font-bold text-xs hover:bg-red-50 hover:text-red-500 transition-all"
                >
                  <Trash2 size={16} />
                  <span>Excluir</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
