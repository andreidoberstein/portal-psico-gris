import React, { useState, useEffect } from "react";
import { X, Loader2 } from "lucide-react";
import { fetchApi } from "@/lib/api";

export type Patient = {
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
  _count?: {
    appointments: number;
  };
};

interface PatientFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (patient: Patient) => void;
  patientToEdit?: Patient | null;
}

export function PatientFormModal({
  isOpen,
  onClose,
  onSuccess,
  patientToEdit = null,
}: PatientFormModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    city: "",
    state: "RS",
    age: "",
    birthDate: "",
    serviceType: "PRESENCIAL",
    servicePlan: "WEEKLY",
  });

  useEffect(() => {
    if (isOpen) {
      if (patientToEdit) {
        setFormData({
          name: patientToEdit.name,
          email: patientToEdit.email || "",
          phone: patientToEdit.phone || "",
          city: patientToEdit.city || "",
          state: patientToEdit.state || "RS",
          age: patientToEdit.age?.toString() || "",
          birthDate: patientToEdit.birthDate ? new Date(patientToEdit.birthDate).toISOString().split('T')[0] : "",
          serviceType: patientToEdit.serviceType || "PRESENCIAL",
          servicePlan: patientToEdit.servicePlan || "WEEKLY",
        });
      } else {
        setFormData({
          name: "",
          email: "",
          phone: "",
          city: "",
          state: "RS",
          age: "",
          birthDate: "",
          serviceType: "PRESENCIAL",
          servicePlan: "WEEKLY",
        });
      }
      setError("");
    }
  }, [isOpen, patientToEdit]);

  const maskPhone = (value: string) => {
    const numbers = value.replace(/\D/g, "");
    if (numbers.length <= 11) {
      return numbers
        .replace(/(\d{2})(\d)/, "($1) $2")
        .replace(/(\d{5})(\d)/, "$1-$2")
        .replace(/(-\d{4})\d+?$/, "$1");
    }
    return value.substring(0, 15);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    // Validação de telefone
    const phoneDigits = formData.phone.replace(/\D/g, "");
    if (phoneDigits.length < 11) {
      setError("Por favor, insira um telefone válido com DDD e 9 dígitos.");
      setIsSubmitting(false);
      return;
    }

    try {
      const submissionData = {
        ...formData,
        email: formData.email || null,
        age: formData.age ? parseInt(formData.age) : null,
        birthDate: formData.birthDate ? new Date(formData.birthDate).toISOString() : null,
      };

      let result;
      if (patientToEdit) {
        result = await fetchApi(`/patients/${patientToEdit.id}`, {
          method: "PATCH",
          body: JSON.stringify(submissionData),
        });
      } else {
        result = await fetchApi("/patients", {
          method: "POST",
          body: JSON.stringify(submissionData),
        });
      }
      
      onSuccess(result);
      onClose();
    } catch (err: any) {
      setError(err.message || "Erro ao salvar paciente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-taupe-dark/40 backdrop-blur-sm z-[200] flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="bg-white rounded-[2.5rem] w-full max-w-2xl shadow-2xl overflow-hidden border border-dusty-rose/20 scale-in-center transition-transform">
        <div className="p-10">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h3 className="text-2xl font-serif font-bold text-taupe-dark">
                {patientToEdit ? 'Editar Paciente' : 'Cadastrar Paciente'}
              </h3>
              <p className="text-taupe-text/60 text-sm mt-1">
                {patientToEdit ? 'Atualize as informações do prontuário.' : 'Insira as informações básicas para o prontuário.'}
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Nome Completo */}
              <div className="md:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-widest text-taupe-dark/60 mb-2 ml-1">Nome Completo *</label>
                <input 
                  type="text" 
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="Ex: Maria Oliveira"
                  className="w-full px-6 py-4 rounded-2xl border border-dusty-rose/20 bg-cream/20 focus:outline-none focus:ring-2 focus:ring-taupe-light/50 transition-all text-taupe-dark font-medium"
                />
              </div>

              {/* E-mail */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-taupe-dark/60 mb-2 ml-1">E-mail</label>
                <input 
                  type="email" 
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  placeholder="maria@email.com"
                  className="w-full px-6 py-4 rounded-2xl border border-dusty-rose/20 bg-cream/20 focus:outline-none focus:ring-2 focus:ring-taupe-light/50 transition-all text-taupe-dark font-medium"
                />
              </div>

              {/* Telefone */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-taupe-dark/60 mb-2 ml-1">Telefone *</label>
                <input 
                  type="text" 
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: maskPhone(e.target.value)})}
                  placeholder="(51) 99999-9999"
                  className="w-full px-6 py-4 rounded-2xl border border-dusty-rose/20 bg-cream/20 focus:outline-none focus:ring-2 focus:ring-taupe-light/50 transition-all text-taupe-dark font-medium"
                />
              </div>

              {/* Idade */}
              <div className="md:col-span-1">
                <label className="block text-xs font-bold uppercase tracking-widest text-taupe-dark/60 mb-2 ml-1">Idade</label>
                <input 
                  type="number" 
                  value={formData.age}
                  onChange={(e) => setFormData({...formData, age: e.target.value})}
                  placeholder="Ex: 28"
                  className="w-full px-6 py-4 rounded-2xl border border-dusty-rose/20 bg-cream/20 focus:outline-none focus:ring-2 focus:ring-taupe-light/50 transition-all text-taupe-dark font-medium"
                />
              </div>
              
              {/* Data de Nascimento */}
              <div className="md:col-span-1">
                <label className="block text-xs font-bold uppercase tracking-widest text-taupe-dark/60 mb-2 ml-1">Data de Nascimento</label>
                <input 
                  type="date" 
                  value={formData.birthDate}
                  onChange={(e) => setFormData({...formData, birthDate: e.target.value})}
                  className="w-full px-6 py-4 rounded-2xl border border-dusty-rose/20 bg-cream/20 focus:outline-none focus:ring-2 focus:ring-taupe-light/50 transition-all text-taupe-dark font-medium"
                />
              </div>

              {/* Cidade */}
              <div className="md:col-span-1">
                <label className="block text-xs font-bold uppercase tracking-widest text-taupe-dark/60 mb-2 ml-1">Cidade</label>
                <input 
                  type="text" 
                  value={formData.city}
                  onChange={(e) => setFormData({...formData, city: e.target.value})}
                  placeholder="Ex: Porto Alegre"
                  className="w-full px-6 py-4 rounded-2xl border border-dusty-rose/20 bg-cream/20 focus:outline-none focus:ring-2 focus:ring-taupe-light/50 transition-all text-taupe-dark font-medium"
                />
              </div>

              {/* Estado */}
              <div className="md:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-widest text-taupe-dark/60 mb-2 ml-1">Estado</label>
                <input 
                  type="text" 
                  value={formData.state}
                  onChange={(e) => setFormData({...formData, state: e.target.value})}
                  placeholder="RS"
                  className="w-full px-6 py-4 rounded-2xl border border-dusty-rose/20 bg-cream/20 focus:outline-none focus:ring-2 focus:ring-taupe-light/50 transition-all text-taupe-dark font-medium"
                />
              </div>

              {/* Tipo de Atendimento */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-taupe-dark/60 mb-3 ml-1">Tipo de Atendimento</label>
                <div className="grid grid-cols-2 gap-3">
                  {['PRESENCIAL', 'ONLINE'].map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setFormData({...formData, serviceType: type})}
                      className={`px-4 py-3 rounded-xl border text-xs font-bold transition-all ${
                        formData.serviceType === type 
                          ? 'bg-taupe-dark text-cream border-taupe-dark shadow-md' 
                          : 'bg-cream/10 border-dusty-rose/20 text-taupe-dark/50 hover:bg-cream/30'
                      }`}
                    >
                      {type === 'PRESENCIAL' ? 'Presencial' : 'Online'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Plano de Atendimento */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-taupe-dark/60 mb-3 ml-1">Frequência</label>
                <div className="grid grid-cols-3 gap-3">
                  {['WEEKLY', 'BIWEEKLY', 'MONTHLY'].map((plan) => (
                    <button
                      key={plan}
                      type="button"
                      onClick={() => setFormData({...formData, servicePlan: plan})}
                      className={`px-4 py-3 rounded-xl border text-[10px] font-bold transition-all ${
                        formData.servicePlan === plan 
                          ? 'bg-taupe-dark text-cream border-taupe-dark shadow-md' 
                          : 'bg-cream/10 border-dusty-rose/20 text-taupe-dark/50 hover:bg-cream/30'
                      }`}
                    >
                      {plan === 'WEEKLY' ? 'Semanal' : plan === 'BIWEEKLY' ? 'Quinzenal' : 'Mensal'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {error && (
              <div className="p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-sm font-medium animate-shake">
                {error}
              </div>
            )}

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
                disabled={isSubmitting}
                className="flex-[1.5] bg-taupe-dark text-cream px-6 py-4 rounded-2xl font-bold shadow-lg hover:bg-taupe-light active:bg-taupe-dark transition-all disabled:opacity-50"
              >
                {isSubmitting ? "Salvando..." : (patientToEdit ? "Salvar Alterações" : "Confirmar Cadastro")}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
