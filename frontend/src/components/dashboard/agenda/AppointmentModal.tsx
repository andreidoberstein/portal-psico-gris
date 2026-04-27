import React, { useState, useEffect, useRef } from "react";
import { X, Calendar as CalendarIcon, Clock, User, FileText, ChevronDown, CircleDollarSign } from "lucide-react";
import { fetchApi } from "@/lib/api";
import { appointmentsService, Appointment, AppointmentType } from "@/lib/appointments";
import { PatientFormModal } from "../patients/PatientFormModal";

interface Patient {
  id: string;
  name: string;
}

interface AppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  appointmentToEdit: Appointment | null;
  initialDate?: Date | null;
}

const APPOINTMENT_TYPES = [
  { value: 'INDIVIDUAL', label: 'Individual' },
  { value: 'COUPLE', label: 'Terapia de Casal' },
  { value: 'SUPERVISION', label: 'Supervisão' },
  { value: 'EVALUATION', label: 'Avaliação' },
  { value: 'PERSONAL', label: 'Pessoal' },
];

export function AppointmentModal({
  isOpen,
  onClose,
  onSuccess,
  appointmentToEdit,
  initialDate,
}: AppointmentModalProps) {
  const [formData, setFormData] = useState({
    patientId: "",
    date: "",
    time: "",
    type: "INDIVIDUAL" as AppointmentType,
    description: "",
    status: "SCHEDULED",
    value: 0,
  });

  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(false);
  const [patientSearch, setPatientSearch] = useState("");
  const [isPatientDropdownOpen, setIsPatientDropdownOpen] = useState(false);
  const [isNewPatientModalOpen, setIsNewPatientModalOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      loadPatients();
      if (appointmentToEdit) {
        const dt = new Date(appointmentToEdit.date);
        setFormData({
          patientId: appointmentToEdit.patientId,
          date: dt.toISOString().split('T')[0],
          time: dt.toTimeString().slice(0, 5),
          type: appointmentToEdit.type,
          description: appointmentToEdit.description || "",
          status: appointmentToEdit.status,
          value: appointmentToEdit.value || 0,
        });
      } else if (initialDate) {
        setFormData(prev => ({
          ...prev,
          date: initialDate.toISOString().split('T')[0],
          time: new Date().toTimeString().slice(0, 5),
        }));
      }
    }
  }, [isOpen, appointmentToEdit, initialDate]);

  const loadPatients = async () => {
    try {
      const data = await fetchApi("/patients");
      setPatients(data);
    } catch (error) {
      console.error("Erro ao carregar pacientes:", error);
    }
  };

  const filteredPatients = patients.filter(p => 
    p.name.toLowerCase().includes(patientSearch.toLowerCase())
  );

  const selectedPatient = patients.find(p => p.id === formData.patientId);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const handleCurrencyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "");
    const numberValue = parseFloat(value) / 100;
    setFormData({ ...formData, value: numberValue });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const combinedDate = new Date(`${formData.date}T${formData.time}:00`).toISOString();
      const payload = {
        patientId: formData.patientId,
        date: combinedDate,
        type: formData.type,
        description: formData.description,
        status: formData.status,
        value: Number(formData.value),
      };

      if (appointmentToEdit) {
        await appointmentsService.update(appointmentToEdit.id, payload);
      } else {
        await appointmentsService.create(payload);
      }

      onSuccess();
      onClose();
    } catch (error) {
      console.error("Erro ao salvar agendamento:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-taupe-dark/40 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white rounded-[2.5rem] w-full max-w-xl shadow-2xl overflow-hidden border border-dusty-rose/20 scale-in-center transition-transform">
        <div className="p-10">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h3 className="text-2xl font-serif font-bold text-taupe-dark">
                {appointmentToEdit ? 'Editar Agendamento' : 'Novo Agendamento'}
              </h3>
              <p className="text-taupe-text/60 text-sm mt-1">
                {appointmentToEdit ? 'Atualize os dados da consulta.' : 'Preencha os dados do atendimento.'}
              </p>
            </div>
            <button 
              onClick={onClose}
              className="p-2 text-taupe-text/40 hover:text-taupe-dark bg-cream/40 rounded-full transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Paciente Search Input */}
            <div className="space-y-1.5" ref={dropdownRef}>
              <div className="flex justify-between items-end mb-2 ml-1">
                <label className="block text-xs font-bold uppercase tracking-widest text-taupe-dark/60">Paciente</label>
                <button 
                  type="button"
                  onClick={() => setIsNewPatientModalOpen(true)}
                  className="text-[10px] font-bold uppercase tracking-widest text-taupe-light hover:text-taupe-dark transition-colors"
                >
                  + Novo Paciente
                </button>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-taupe-dark/40">
                  <User size={18} />
                </div>
                <input
                  type="text"
                  placeholder="Pesquisar paciente..."
                  value={isPatientDropdownOpen ? patientSearch : (selectedPatient ? selectedPatient.name : "")}
                  onChange={(e) => {
                    setPatientSearch(e.target.value);
                    setIsPatientDropdownOpen(true);
                  }}
                  onFocus={() => setIsPatientDropdownOpen(true)}
                  className="w-full pl-12 pr-6 py-4 rounded-2xl border border-dusty-rose/20 bg-cream/20 focus:outline-none focus:ring-2 focus:ring-taupe-light/50 transition-all text-taupe-dark font-medium"
                  required
                />
                
                {isPatientDropdownOpen && (
                  <div className="absolute z-10 w-full mt-2 bg-white border border-dusty-rose/20 rounded-2xl shadow-xl max-h-48 overflow-y-auto">
                    {filteredPatients.length > 0 ? (
                      filteredPatients.map(p => (
                        <div
                          key={p.id}
                          className="px-6 py-3 hover:bg-cream/40 cursor-pointer text-taupe-dark transition-colors border-b border-cream/50 last:border-0"
                          onClick={() => {
                            setFormData({ ...formData, patientId: p.id });
                            setIsPatientDropdownOpen(false);
                            setPatientSearch("");
                          }}
                        >
                          <span className="font-medium">{p.name}</span>
                        </div>
                      ))
                    ) : (
                      <div className="px-6 py-4 text-sm text-taupe-text/60 italic">Nenhum paciente encontrado.</div>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-widest text-taupe-dark/60 mb-2 ml-1">Data</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-taupe-dark/40">
                    <CalendarIcon size={18} />
                  </div>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({...formData, date: e.target.value})}
                    className="w-full pl-12 pr-6 py-4 rounded-2xl border border-dusty-rose/20 bg-cream/20 focus:outline-none focus:ring-2 focus:ring-taupe-light/50 transition-all text-taupe-dark font-medium"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-widest text-taupe-dark/60 mb-2 ml-1">Horário</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-taupe-dark/40">
                    <Clock size={18} />
                  </div>
                  <input
                    type="time"
                    required
                    value={formData.time}
                    onChange={(e) => setFormData({...formData, time: e.target.value})}
                    className="w-full pl-12 pr-6 py-4 rounded-2xl border border-dusty-rose/20 bg-cream/20 focus:outline-none focus:ring-2 focus:ring-taupe-light/50 transition-all text-taupe-dark font-medium"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-widest text-taupe-dark/60 mb-2 ml-1">Valor da Consulta (R$)</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-taupe-dark/40">
                  <CircleDollarSign size={18} />
                </div>
                <input
                  type="text"
                  placeholder="0,00"
                  value={formatCurrency(formData.value)}
                  onChange={handleCurrencyChange}
                  className="w-full pl-12 pr-6 py-4 rounded-2xl border border-dusty-rose/20 bg-cream/20 focus:outline-none focus:ring-2 focus:ring-taupe-light/50 transition-all text-taupe-dark font-medium"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-widest text-taupe-dark/60 mb-2 ml-1">Tipo de Consulta</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {APPOINTMENT_TYPES.map(type => (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => setFormData({...formData, type: type.value as AppointmentType})}
                    className={`px-4 py-3 rounded-xl border text-[10px] font-bold uppercase tracking-widest transition-all ${
                      formData.type === type.value 
                        ? 'bg-taupe-dark text-cream border-taupe-dark shadow-md' 
                        : 'bg-cream/10 border-dusty-rose/20 text-taupe-dark/50 hover:bg-cream/30'
                    }`}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-widest text-taupe-dark/60 mb-2 ml-1">Observações / Motivo</label>
              <div className="relative">
                <div className="absolute top-4 left-4 text-taupe-dark/40">
                  <FileText size={18} />
                </div>
                <textarea
                  placeholder="Detalhes adicionais..."
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full pl-12 pr-6 py-4 rounded-2xl border border-dusty-rose/20 bg-cream/20 focus:outline-none focus:ring-2 focus:ring-taupe-light/50 transition-all text-taupe-dark font-medium resize-none"
                />
              </div>
            </div>

            <div className="pt-4 flex gap-4">
              <button 
                type="button"
                onClick={onClose}
                className="flex-1 px-6 py-4 rounded-2xl border border-taupe-dark/10 text-taupe-dark/70 font-bold hover:bg-cream/40 transition-all"
              >
                Cancelar
              </button>
              <button 
                type="submit"
                disabled={loading || !formData.patientId}
                className="flex-[1.5] bg-taupe-dark text-cream px-6 py-4 rounded-2xl font-bold shadow-lg hover:bg-taupe-light active:bg-taupe-dark transition-all disabled:opacity-50"
              >
                {loading ? 'Salvando...' : (appointmentToEdit ? 'Salvar Alterações' : 'Confirmar Agenda')}
              </button>
            </div>
          </form>
        </div>
      </div>
      <PatientFormModal 
        isOpen={isNewPatientModalOpen}
        onClose={() => setIsNewPatientModalOpen(false)}
        onSuccess={(newPatient) => {
          loadPatients();
          setFormData(prev => ({ ...prev, patientId: newPatient.id }));
          setPatientSearch("");
        }}
      />
    </div>
  );
}
