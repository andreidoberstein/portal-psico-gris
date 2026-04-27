"use client";

import { useState, useEffect } from "react";
import { Loader2, Pencil, Trash2, UserPlus, X, Search, Filter, Users, UserCheck, UserX, Activity, ArrowLeft, ArrowRight } from "lucide-react";
import { fetchApi } from "@/lib/api";
import { PatientDetailsModal } from "@/components/dashboard/patients/PatientDetailsModal";
import { PatientFormModal, Patient } from "@/components/dashboard/patients/PatientFormModal";

export default function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [deletingPatient, setDeletingPatient] = useState<Patient | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Stats & Filter & Pagination states
  const [stats, setStats] = useState({ total: 0, active: 0, inactive: 0, appointmentsCount: 0 });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [cursorStack, setCursorStack] = useState<(string|null)[]>([null]);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  
  // Details Modal state
  const [selectedPatientDetails, setSelectedPatientDetails] = useState<any>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);

  const loadStats = async () => {
    try {
      const data = await fetchApi("/patients/stats");
      setStats(data);
    } catch (error) {
      console.error("Erro ao carregar estatísticas:", error);
    }
  };

  const loadPatients = async (index: number = 0, isReset: boolean = false) => {
    try {
      setLoading(true);
      const cursor = isReset ? null : cursorStack[index];
      const limit = 10;
      const data = await fetchApi(`/patients?search=${search}&status=${statusFilter}&take=${limit + 1}${cursor ? `&cursor=${cursor}` : ""}`);
      
      if (data.length > limit) {
        setHasMore(true);
        const nextData = data.slice(0, limit);
        setPatients(nextData);
        
        // Prepare next cursor
        const nextCursor = nextData[nextData.length - 1].id;
        if (isReset) {
          setCursorStack([null, nextCursor]);
          setCurrentPageIndex(0);
        } else {
          const newStack = [...cursorStack];
          newStack[index + 1] = nextCursor;
          setCursorStack(newStack);
        }
      } else {
        setHasMore(false);
        setPatients(data);
        if (isReset) {
          setCursorStack([null]);
          setCurrentPageIndex(0);
        }
      }
    } catch (error) {
      console.error("Erro ao carregar pacientes:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
    loadPatients(0, true);
  }, [statusFilter]);

  // Handle search with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      loadPatients(0, true);
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  const handleNextPage = () => {
    if (hasMore) {
      const nextIndex = currentPageIndex + 1;
      setCurrentPageIndex(nextIndex);
      loadPatients(nextIndex);
    }
  };

  const handlePrevPage = () => {
    if (currentPageIndex > 0) {
      const prevIndex = currentPageIndex - 1;
      setCurrentPageIndex(prevIndex);
      loadPatients(prevIndex);
    }
  };

  const handleDeletePatient = async () => {
    if (!deletingPatient) return;
    setIsSubmitting(true);
    try {
      await fetchApi(`/patients/${deletingPatient.id}`, {
        method: "DELETE",
      });
      setDeletingPatient(null);
      loadPatients();
      loadStats();
    } catch (err: any) {
      alert("Erro ao excluir: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const openEditModal = (patient: Patient) => {
    setEditingPatient(patient);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingPatient(null);
  };

  const openDetailsModal = async (patientId: string) => {
    try {
      setLoading(true);
      const data = await fetchApi(`/patients/${patientId}`);
      setSelectedPatientDetails(data);
      setIsDetailsModalOpen(true);
    } catch (error) {
      console.error("Erro ao carregar detalhes do paciente:", error);
      alert("Erro ao carregar detalhes.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      <div className="flex justify-between items-center bg-white p-8 rounded-3xl border border-dusty-rose/30 shadow-sm">
        <div>
          <h1 className="text-3xl font-serif font-bold text-taupe-dark">Meus Pacientes</h1>
          <p className="text-taupe-text/70 mt-1">Gerencie a base de dados de seus consulentes.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-taupe-dark text-cream px-6 py-3 rounded-xl flex items-center space-x-2 hover:bg-taupe-light active:bg-taupe-dark transition-all shadow-md hover:shadow-lg"
        >
          <UserPlus size={20} />
          <span className="font-bold tracking-wide">Novo Paciente</span>
        </button>
      </div>

      {/* Dashboards Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
        <div className="bg-white p-6 rounded-3xl border border-dusty-rose/20 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-taupe-dark/10 flex items-center justify-center text-taupe-dark">
            <Users size={24} />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold tracking-widest text-taupe-text/40">Total</p>
            <h3 className="text-2xl font-bold text-taupe-dark">{stats.total}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-dusty-rose/20 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-green-50 flex items-center justify-center text-green-600">
            <UserCheck size={24} />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold tracking-widest text-taupe-text/40">Ativos</p>
            <h3 className="text-2xl font-bold text-taupe-dark">{stats.active}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-dusty-rose/20 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-red-50 flex items-center justify-center text-red-400">
            <UserX size={24} />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold tracking-widest text-taupe-text/40">Inativos</p>
            <h3 className="text-2xl font-bold text-taupe-dark">{stats.inactive}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-dusty-rose/20 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-dusty-rose/20 flex items-center justify-center text-taupe-dark font-bold">
            <Activity size={24} />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold tracking-widest text-taupe-text/40">Sessões</p>
            <h3 className="text-2xl font-bold text-taupe-dark">{stats.appointmentsCount}</h3>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-dusty-rose/30 shadow-sm overflow-hidden">
        {/* Filters Bar */}
        <div className="p-6 border-b border-dusty-rose/10 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-cream/5">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-taupe-text/30" size={18} />
            <input 
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nome ou e-mail..."
              className="w-full pl-12 pr-6 py-3 rounded-2xl border border-dusty-rose/20 focus:outline-none focus:ring-2 focus:ring-taupe-light/30 transition-all text-taupe-dark"
            />
          </div>
          <div className="flex items-center space-x-2">
            <Filter className="text-taupe-text/40 mr-1" size={18} />
            {['ALL', 'ACTIVE', 'INACTIVE'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${
                  statusFilter === status 
                    ? 'bg-taupe-dark text-white' 
                    : 'bg-cream text-taupe-text/60 hover:bg-dusty-rose/30'
                }`}
              >
                {status === 'ALL' ? 'Todos' : status === 'ACTIVE' ? 'Ativos' : 'Inativos'}
              </button>
            ))}
          </div>
        </div>

        {/* Table Area */}
        <div className="min-h-[400px]">
          {loading && patients.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-20 text-taupe-text/50">
              <Loader2 className="animate-spin mb-4" size={32} />
              <p>Carregando prontuários...</p>
            </div>
          ) : patients.length === 0 ? (
            <div className="text-center py-20 px-4">
              <p className="text-taupe-text/60 italic">Nenhum paciente encontrado para os filtros selecionados.</p>
            </div>
          ) : (
            <div className="overflow-x-auto relative">
              {loading && (
                <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] z-10 flex items-center justify-center">
                   <Loader2 className="animate-spin text-taupe-dark" size={32} />
                </div>
              )}
              <table className="w-full text-left">
                <thead className="bg-cream/30 border-b border-dusty-rose/20">
                  <tr>
                    <th className="px-8 py-5 font-bold text-taupe-dark text-xs uppercase tracking-widest">Paciente</th>
                    <th className="px-8 py-5 font-bold text-taupe-dark text-xs uppercase tracking-widest text-center">Plano</th>
                    <th className="px-8 py-5 font-bold text-taupe-dark text-xs uppercase tracking-widest text-center">Sessões</th>
                    <th className="px-8 py-5 font-bold text-taupe-dark text-xs uppercase tracking-widest">Contato</th>
                    <th className="px-8 py-5 font-bold text-taupe-dark text-xs uppercase tracking-widest text-center">Status</th>
                    <th className="px-8 py-5 font-bold text-taupe-dark text-xs uppercase tracking-widest text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dusty-rose/10">
                  {patients.map((patient) => (
                    <tr key={patient.id} className="hover:bg-cream/20 transition-colors group">
                      <td className="px-8 py-6">
                        <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 rounded-2xl bg-dusty-rose/20 flex items-center justify-center text-taupe-dark font-serif font-bold text-xl shadow-inner group-hover:bg-dusty-rose/30 transition-colors cursor-pointer" onClick={() => openDetailsModal(patient.id)}>
                            {patient.name[0]}
                          </div>
                          <div>
                            <button 
                              onClick={() => openDetailsModal(patient.id)}
                              className="font-bold text-taupe-dark block text-lg hover:text-taupe-light transition-colors text-left"
                            >
                              {patient.name}
                            </button>
                            <span className="text-xs text-taupe-text/50 font-medium uppercase tracking-tighter">ID: {patient.id.split("-")[0]}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-center">
                        <span className="text-xs font-bold text-taupe-dark/80 bg-cream px-3 py-1.5 rounded-lg border border-dusty-rose/20 uppercase tracking-tighter">
                          {patient.servicePlan === 'WEEKLY' ? 'Semanal' : patient.servicePlan === 'BIWEEKLY' ? 'Quinzenal' : 'Mensal'}
                        </span>
                      </td>
                      <td className="px-8 py-6 text-center">
                        <span className="text-sm font-bold text-taupe-dark">
                          {patient._count?.appointments || 0}
                        </span>
                      </td>
                      <td className="px-8 py-6">
                        <div className="space-y-1">
                          <p className="text-sm font-semibold text-taupe-dark">{patient.phone || "-"}</p>
                          <p className="text-xs text-taupe-text/60 italic">{patient.email || "-"}</p>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-center">
                        <span className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-sm ${
                          patient.status === 'ACTIVE' 
                            ? 'bg-green-100 text-green-700 border border-green-200' 
                            : 'bg-taupe-light/10 text-taupe-text/60 border border-taupe-light/20'
                        }`}>
                          {patient.status === 'ACTIVE' ? 'Ativo' : 'Inativo'}
                        </span>
                      </td>
                      <td className="px-8 py-6 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <button 
                            onClick={() => openEditModal(patient)}
                            className="p-2 text-taupe-text/40 hover:text-taupe-dark hover:bg-cream rounded-lg transition-all"
                            title="Editar"
                          >
                            <Pencil size={18} />
                          </button>
                          <button 
                            onClick={() => setDeletingPatient(patient)}
                            className="p-2 text-red-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                            title="Excluir"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination Controls */}
        <div className="p-6 border-t border-dusty-rose/10 flex items-center justify-between bg-cream/5">
          <div className="text-xs text-taupe-text/40 font-bold uppercase tracking-widest">
            Página {currentPageIndex + 1}
          </div>
          <div className="flex items-center space-x-4">
            <button 
              onClick={handlePrevPage}
              disabled={currentPageIndex === 0 || loading}
              className="p-3 rounded-xl border border-dusty-rose/20 text-taupe-dark disabled:opacity-30 hover:bg-cream transition-all flex items-center space-x-2 shadow-sm"
            >
              <ArrowLeft size={18} />
              <span className="text-[10px] font-bold uppercase tracking-widest px-2">Anterior</span>
            </button>
            <button 
              onClick={handleNextPage}
              disabled={!hasMore || loading}
              className="p-3 rounded-xl bg-taupe-dark text-white disabled:opacity-30 hover:bg-taupe-light transition-all flex items-center space-x-2 shadow-md active:scale-95"
            >
              <span className="text-[10px] font-bold uppercase tracking-widest px-2">Próximo</span>
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Modal Novo/Editar Paciente */}
      <PatientFormModal 
        isOpen={isModalOpen}
        onClose={closeModal}
        onSuccess={() => {
          loadPatients(0, true);
          loadStats();
        }}
        patientToEdit={editingPatient}
      />

      {/* Modal Confirmação de Exclusão */}
      {deletingPatient && (
        <div className="fixed inset-0 bg-taupe-dark/40 backdrop-blur-sm z-[110] flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-[2.5rem] w-full max-w-md shadow-2xl overflow-hidden border border-red-100 scale-in-center transition-transform">
            <div className="p-10 text-center">
              <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <Trash2 size={40} />
              </div>
              <h3 className="text-2xl font-serif font-bold text-taupe-dark mb-2">Excluir Paciente</h3>
              <p className="text-taupe-text/70 mb-8">
                Tem certeza que deseja remover <strong>{deletingPatient.name}</strong>? Esta ação não poderá ser desfeita.
              </p>
              
              <div className="flex gap-4">
                <button 
                  onClick={() => setDeletingPatient(null)}
                  className="flex-1 px-6 py-4 rounded-2xl border border-taupe-dark/10 text-taupe-dark/70 font-bold hover:bg-cream/40 transition-all"
                >
                  Manter
                </button>
                <button 
                  onClick={handleDeletePatient}
                  disabled={isSubmitting}
                  className="flex-1 bg-red-500 text-white px-6 py-4 rounded-2xl font-bold shadow-lg hover:bg-red-600 active:bg-red-700 transition-all disabled:opacity-50"
                >
                  {isSubmitting ? "Excluindo..." : "Sim, Excluir"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Detalhes do Paciente */}
      <PatientDetailsModal 
        isOpen={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        patient={selectedPatientDetails}
      />
    </div>
  );
}
