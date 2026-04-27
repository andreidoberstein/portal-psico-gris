"use client";

import React, { useState, useEffect } from "react";
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Calendar, 
  Target, 
  CheckCircle2, 
  Clock, 
  Search,
  ChevronLeft,
  ChevronRight,
  Filter,
  CircleDollarSign,
  Loader2,
  ArrowRight
} from "lucide-react";
import { financialService, FinancialDashboardMetrics } from "@/lib/financial";
import { Appointment } from "@/lib/appointments";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';

export default function FinancialDashboard() {
  const [metrics, setMetrics] = useState<FinancialDashboardMetrics | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [cursorStack, setCursorStack] = useState<(string|null)[]>([null]);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [tempGoalValue, setTempGoalValue] = useState("");
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());
  
  const currentMonth = currentDate.getMonth() + 1;
  const currentYear = currentDate.getFullYear();

  const loadMetrics = async () => {
    try {
      const metricsData = await financialService.getDashboard(currentMonth, currentYear);
      setMetrics(metricsData);
    } catch (error) {
      console.error("Erro ao carregar métricas financeiras:", error);
    }
  };

  const loadAppointments = async (index: number = 0, isReset: boolean = false) => {
    try {
      if (isReset) setIsResetting(true);
      const limit = 10;
      const cursor = isReset ? null : cursorStack[index];
      
      const start = new Date(currentYear, currentMonth - 1, 1).toISOString();
      const end = new Date(currentYear, currentMonth, 0, 23, 59, 59).toISOString();
      
      const data = await financialService.getAppointments({
        start,
        end,
        status: statusFilter === "ALL" ? undefined : statusFilter,
        cursor: cursor || undefined,
        take: limit + 1
      });

      if (data.length > limit) {
        setHasMore(true);
        const nextData = data.slice(0, limit);
        setAppointments(nextData);
        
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
        setAppointments(data);
        if (isReset) {
          setCursorStack([null]);
          setCurrentPageIndex(0);
        }
      }
    } catch (error) {
      console.error("Erro ao carregar agendamentos:", error);
    } finally {
      setIsResetting(false);
    }
  };

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await Promise.all([loadMetrics(), loadAppointments(0, true)]);
      setLoading(false);
    };
    init();
  }, [currentMonth, currentYear, statusFilter]);

  const handleNextPage = () => {
    if (hasMore) {
      const nextIndex = currentPageIndex + 1;
      setCurrentPageIndex(nextIndex);
      loadAppointments(nextIndex);
    }
  };

  const handlePrevPage = () => {
    if (currentPageIndex > 0) {
      const prevIndex = currentPageIndex - 1;
      setCurrentPageIndex(prevIndex);
      loadAppointments(prevIndex);
    }
  };

  const handleUpdatePayment = async (id: string, status: string) => {
    try {
      await financialService.updatePayment(id, { paymentStatus: status });
      loadMetrics();
      loadAppointments(currentPageIndex);
    } catch (err) {
      console.error("Erro ao atualizar pagamento:", err);
    }
  };

  const handleSetGoal = async () => {
    const numericValue = parseFloat(tempGoalValue.replace(/\./g, '').replace(',', '.'));
    if (isNaN(numericValue)) return;

    try {
      setLoading(true);
      await financialService.upsertGoal({
        type: 'MONTHLY',
        amount: numericValue,
        month: currentMonth,
        year: currentYear
      });
      await loadMetrics();
      setIsEditingGoal(false);
    } catch (err) {
      console.error("Erro ao salvar meta:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleGoalMaskChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, "");
    const numericValue = value ? parseInt(value) / 100 : 0;
    
    setTempGoalValue(new Intl.NumberFormat('pt-BR', {
      minimumFractionDigits: 2,
    }).format(numericValue));
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  const nextMonth = () => setCurrentDate(new Date(currentYear, currentMonth, 1));
  const prevMonth = () => setCurrentDate(new Date(currentYear, currentMonth - 2, 1));

  if (loading && !metrics) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-taupe-dark/60">
        <Loader2 className="animate-spin mb-4" size={40} />
        <p className="font-medium tracking-wide">Calculando performance financeira...</p>
      </div>
    );
  }

  if (!metrics) return null;

  const goalProgress = metrics.goal > 0 ? (metrics.realized / metrics.goal) * 100 : 0;
  
  const chartData = metrics.monthlyPerformance.map(m => ({
    name: new Date(currentYear, m.month - 1).toLocaleString('pt-BR', { month: 'short' }),
    valor: m.amount,
    month: m.month
  }));

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 pb-6 border-b border-taupe-dark/10">
        <div>
          <h1 className="text-3xl font-serif font-bold text-taupe-dark">Gestão Financeira</h1>
          <p className="text-taupe-text/70 mt-1">Acompanhe seu faturamento, metas e recebimentos.</p>
        </div>
        <div className="flex items-center space-x-4 bg-white p-1.5 rounded-2xl border border-dusty-rose/30 shadow-sm">
          <button onClick={prevMonth} className="p-2 hover:bg-cream rounded-xl transition-colors text-taupe-dark"><ChevronLeft size={20} /></button>
          <span className="font-bold text-taupe-dark px-4 min-w-[140px] text-center capitalize">
            {currentDate.toLocaleString('pt-BR', { month: 'long', year: 'numeric' })}
          </span>
          <button onClick={nextMonth} className="p-2 hover:bg-cream rounded-xl transition-colors text-taupe-dark"><ChevronRight size={20} /></button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-8 rounded-[2rem] border border-dusty-rose/20 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 text-green-500/10 group-hover:text-green-500/20 transition-colors">
            <TrendingUp size={80} strokeWidth={1} />
          </div>
          <p className="text-xs font-bold uppercase tracking-widest text-taupe-text/50 mb-4">Total Realizado</p>
          <h3 className="text-4xl font-bold text-taupe-dark">{formatCurrency(metrics.realized)}</h3>
          <p className="text-xs text-green-600 font-medium mt-6 flex items-center">
            <CheckCircle2 size={14} className="mr-1.5" /> Valor efetivamente recebido
          </p>
        </div>

        <div className="bg-white p-8 rounded-[2rem] border border-dusty-rose/20 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 text-taupe-light/10 group-hover:text-taupe-light/20 transition-colors">
            <Calendar size={80} strokeWidth={1} />
          </div>
          <p className="text-xs font-bold uppercase tracking-widest text-taupe-text/50 mb-4">Total Previsto</p>
          <h3 className="text-4xl font-bold text-taupe-dark">{formatCurrency(metrics.projected)}</h3>
          <p className="text-xs text-taupe-text/60 font-medium mt-6 flex items-center">
            <Clock size={14} className="mr-1.5" /> Baseado na agenda do mês
          </p>
        </div>

        <div className="bg-taupe-dark p-8 rounded-[2rem] shadow-xl relative overflow-hidden h-full flex flex-col justify-between">
          <div className="absolute top-0 right-0 p-8 text-white/5 pointer-events-none">
            <Target size={80} strokeWidth={1} />
          </div>
          <div>
            <div className="flex justify-between items-start mb-4">
              <p className="text-xs font-bold uppercase tracking-widest text-cream/50">Meta Mensal</p>
              {!isEditingGoal ? (
                <button 
                  onClick={() => {
                    setTempGoalValue(new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2 }).format(metrics.goal));
                    setIsEditingGoal(true);
                  }} 
                  className="text-[10px] font-bold uppercase bg-white/10 hover:bg-white/20 text-cream px-3 py-1 rounded-full transition-colors tracking-tighter"
                >
                  Ajustar
                </button>
              ) : (
                <div className="flex space-x-2">
                  <button 
                    onClick={() => setIsEditingGoal(false)} 
                    className="text-[10px] font-bold uppercase text-cream/50 hover:text-white transition-colors tracking-tighter"
                  >
                    Cancelar
                  </button>
                  <button 
                    onClick={handleSetGoal} 
                    className="text-[10px] font-bold uppercase bg-dusty-rose text-white px-3 py-1 rounded-full transition-colors tracking-tighter"
                  >
                    Salvar
                  </button>
                </div>
              )}
            </div>
            
            {isEditingGoal ? (
              <div className="relative mt-2">
                <span className="absolute left-0 top-1/2 -translate-y-1/2 text-3xl font-bold text-cream/40">R$</span>
                <input
                  autoFocus
                  type="text"
                  value={tempGoalValue}
                  onChange={handleGoalMaskChange}
                  className="bg-transparent border-b border-cream/20 text-4xl font-bold text-cream focus:outline-none focus:border-cream w-full pl-14 pb-1"
                />
              </div>
            ) : (
              <h3 className="text-4xl font-bold text-cream">{formatCurrency(metrics.goal)}</h3>
            )}
          </div>
          
          <div className="mt-8 space-y-2">
            <div className="flex justify-between text-[10px] font-bold uppercase tracking-tighter text-cream/70">
              <span>Progresso</span>
              <span>{goalProgress.toFixed(1)}%</span>
            </div>
            <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
              <div 
                className="h-full bg-dusty-rose transition-all duration-700 ease-out" 
                style={{ width: `${Math.min(goalProgress, 100)}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        
        {/* Monthly Performance Chart */}
        <div className="lg:col-span-3 bg-white p-8 rounded-[2.5rem] border border-dusty-rose/20 shadow-sm">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-xl font-serif font-bold text-taupe-dark">Evolução do Faturamento</h3>
            <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-widest text-taupe-text/40">
              <div className="w-3 h-3 bg-taupe-dark rounded-full"></div>
              <span>Ano {currentYear}</span>
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3EBE3" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#BAAB9B', fontSize: 10, fontWeight: 700 }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#BAAB9B', fontSize: 10, fontWeight: 700 }}
                />
                <Tooltip 
                  cursor={{ fill: '#FDF6F0' }}
                  contentStyle={{ 
                    borderRadius: '16px', 
                    border: 'none', 
                    boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                    padding: '12px'
                  }}
                  formatter={(value: any) => [formatCurrency(Number(value)), 'Faturamento']}
                />
                <Bar 
                  dataKey="valor" 
                  radius={[8, 8, 0, 0]}
                  barSize={32}
                >
                  {chartData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.month === currentMonth ? '#4A3728' : '#BAAB9B'} 
                      fillOpacity={entry.month === currentMonth ? 1 : 0.4}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Info lateral */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-cream/30 p-8 rounded-[2.5rem] border border-dusty-rose/10 h-full relative overflow-hidden flex flex-col justify-between">
             <div className="absolute -bottom-10 -right-10 text-taupe-dark/5 pointer-events-none">
                <CircleDollarSign size={200} />
             </div>
             <div>
                <h3 className="text-2xl font-serif font-bold text-taupe-dark leading-snug">Metas e<br/>Expansão</h3>
                <p className="text-taupe-text/60 mt-4 text-sm leading-relaxed">
                  Visão estratégica baseada no semestre e ano civil para planejar investimentos na sua clínica.
                </p>
             </div>
             
             <div className="mt-10 space-y-8 relative z-10">
                {/* Semester Section */}
                <div className="space-y-3">
                  <div className="flex justify-between items-end">
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-taupe-text/50">Semestre Corrente</span>
                    <span className="text-xs font-bold text-taupe-dark">
                      {(((metrics.semiRealized || 0) / ((metrics.semiProjected || 0) || 1)) * 100).toFixed(0)}%
                    </span>
                  </div>
                  <div className="h-3 w-full bg-white/50 rounded-full overflow-hidden border border-white/50">
                    <div 
                      className="h-full bg-taupe-dark transition-all duration-1000" 
                      style={{ width: `${Math.min(((metrics.semiRealized || 0) / ((metrics.semiProjected || 0) || 1)) * 100, 100)}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-[10px] font-medium text-taupe-text/60">
                    <span>Realizado: {formatCurrency(metrics.semiRealized || 0)}</span>
                    <span className="text-right font-bold text-taupe-dark/60">Projetado: {formatCurrency(metrics.semiProjected || 0)}</span>
                  </div>
                </div>

                {/* Annual Section */}
                <div className="space-y-3">
                  <div className="flex justify-between items-end">
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-taupe-text/50">Ano Corrente</span>
                    <span className="text-xs font-bold text-taupe-dark">
                      {(((metrics.annualRealized || 0) / ((metrics.annualProjected || 0) || 1)) * 100).toFixed(0)}%
                    </span>
                  </div>
                  <div className="h-3 w-full bg-white/50 rounded-full overflow-hidden border border-white/50">
                    <div 
                      className="h-full bg-dusty-rose transition-all duration-1000" 
                      style={{ width: `${Math.min(((metrics.annualRealized || 0) / ((metrics.annualProjected || 0) || 1)) * 100, 100)}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-[10px] font-medium text-taupe-text/60">
                    <span>Realizado: {formatCurrency(metrics.annualRealized || 0)}</span>
                    <span className="text-right font-bold text-taupe-dark/60">Projetado: {formatCurrency(metrics.annualProjected || 0)}</span>
                  </div>
                </div>
             </div>
          </div>
        </div>
      </div>

      {/* Appointment Payment List */}
      <div className="bg-white rounded-[2.5rem] border border-dusty-rose/20 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-taupe-dark/10 flex justify-between items-center bg-taupe-dark/5">
          <div className="flex items-center space-x-4">
              <div className="p-3 bg-taupe-dark text-white rounded-2xl">
                 <Filter size={20} />
              </div>
              <h3 className="text-xl font-serif font-bold text-taupe-dark">Fila de Recebimento</h3>
          </div>
          <div className="flex items-center space-x-2">
            <Filter size={18} className="text-taupe-text/40" />
            <div className="flex bg-white p-1 rounded-xl border border-dusty-rose/20">
              {['ALL', 'PAID', 'PENDING'].map((status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${
                    statusFilter === status 
                      ? 'bg-taupe-dark text-white' 
                      : 'text-taupe-text/40 hover:bg-cream'
                  }`}
                >
                  {status === 'ALL' ? 'Todos' : status === 'PAID' ? 'Pagos' : 'Pendentes'}
                </button>
              ))}
            </div>
          </div>
        </div>
        
        <div className="overflow-x-auto relative">
          {isResetting && (
            <div className="absolute inset-0 bg-white/40 backdrop-blur-[1px] z-10 flex items-center justify-center">
              <Loader2 className="animate-spin text-taupe-dark" size={32} />
            </div>
          )}
          <table className="w-full text-left">
            <thead>
              <tr className="bg-taupe-dark/5 text-[10px] font-bold uppercase tracking-[0.2em] text-taupe-text/50">
                <th className="px-8 py-5">Data/Hora</th>
                <th className="px-8 py-5">Paciente</th>
                <th className="px-8 py-5">Valor</th>
                <th className="px-8 py-5">Status Pagamento</th>
                <th className="px-8 py-5 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-taupe-dark/5">
              {appointments.length > 0 ? (
                appointments.map((apt) => (
                  <tr key={apt.id} className="hover:bg-cream/10 transition-colors group">
                    <td className="px-8 py-5">
                      <div className="flex flex-col">
                        <span className="font-bold text-taupe-dark">{new Date(apt.date).toLocaleDateString('pt-BR')}</span>
                        <span className="text-[10px] font-bold text-taupe-text/40">{new Date(apt.date).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-lg bg-cream flex items-center justify-center font-bold text-taupe-dark text-xs">{apt.patient?.name[0]}</div>
                        <span className="font-medium text-taupe-dark">{apt.patient?.name}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <span className="font-bold text-taupe-dark">{formatCurrency(apt.value)}</span>
                    </td>
                    <td className="px-8 py-5">
                      {apt.paymentStatus === 'PAID' ? (
                        <span className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-green-50 text-green-700 border border-green-200 rounded-full text-[10px] font-bold uppercase tracking-widest">
                           <CheckCircle2 size={12} />
                           <span>Pago</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-orange-50 text-orange-700 border border-orange-200 rounded-full text-[10px] font-bold uppercase tracking-widest">
                           <Clock size={12} />
                           <span>Pendente</span>
                        </span>
                      )}
                    </td>
                    <td className="px-8 py-5 text-right">
                      {apt.paymentStatus !== 'PAID' ? (
                        <button 
                          onClick={() => handleUpdatePayment(apt.id, 'PAID')}
                          className="text-xs font-bold uppercase tracking-widest text-taupe-dark bg-cream hover:bg-taupe-light hover:text-white px-4 py-2 rounded-xl transition-all shadow-sm flex items-center space-x-2 ml-auto"
                        >
                          <span>Validar</span>
                          <ArrowRight size={14} />
                        </button>
                      ) : (
                        <button 
                          onClick={() => handleUpdatePayment(apt.id, 'PENDING')}
                          className="text-[10px] font-bold uppercase tracking-widest text-taupe-text/30 hover:text-red-500 transition-colors"
                        >
                          Estornar
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-8 py-20 text-center text-taupe-text/50 italic">
                    Nenhum agendamento encontrado para este período.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="p-6 border-t border-taupe-dark/10 flex items-center justify-between bg-taupe-dark/5">
          <div className="text-[10px] font-bold uppercase tracking-widest text-taupe-text/40">
            Página {currentPageIndex + 1}
          </div>
          <div className="flex items-center space-x-4">
            <button 
              onClick={handlePrevPage}
              disabled={currentPageIndex === 0 || loading || isResetting}
              className="px-4 py-2 rounded-xl border border-dusty-rose/20 text-taupe-dark text-[10px] font-bold uppercase tracking-widest transition-all hover:bg-white disabled:opacity-30"
            >
              Anterior
            </button>
            <button 
              onClick={handleNextPage}
              disabled={!hasMore || loading || isResetting}
              className="px-4 py-2 rounded-xl bg-taupe-dark text-white text-[10px] font-bold uppercase tracking-widest transition-all hover:bg-taupe-light disabled:opacity-30"
            >
              Próximo
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}
