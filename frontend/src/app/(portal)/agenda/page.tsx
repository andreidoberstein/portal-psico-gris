"use client";

import React, { useEffect, useState, useRef } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import listPlugin from "@fullcalendar/list";
import interactionPlugin from "@fullcalendar/interaction";

import { Plus, Calendar as CalendarIcon, List, Clock, Loader2 } from "lucide-react";
import { appointmentsService, Appointment } from "@/lib/appointments";
import { AppointmentModal } from "@/components/dashboard/agenda/AppointmentModal";
import { AppointmentDetailsModal } from "@/components/dashboard/agenda/AppointmentDetailsModal";
import { getHolidays } from "@/lib/holidays";
import { useMemo } from "react";

export default function AgendaPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const calendarRef = useRef<FullCalendar>(null);

  const loadAppointments = async () => {
    setLoading(true);
    try {
      const data = await appointmentsService.findAll();
      setAppointments(data);
    } catch (error) {
      console.error("Failed to load appointments", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  const handleEventClick = (info: any) => {
    if (info.event.extendedProps.type === 'HOLIDAY') return;
    const id = info.event.id;
    const found = appointments.find((a) => a.id === id);
    if (found) {
      setSelectedAppointment(found);
      setIsDetailsOpen(true);
    }
  };

  const handleDateClick = (info: any) => {
    setSelectedAppointment(null);
    setSelectedDate(info.date);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await appointmentsService.remove(id);
      loadAppointments();
    } catch (err) {
      console.error("Erro ao remover:", err);
    }
  };

  const getEventStyle = (status: string, type: string) => {
    if (status === 'DONE') return { bg: '#FDF6F0', text: '#8B5E3C' }; // Done style
    if (status === 'CANCELLED') return { bg: '#FEE2E2', text: '#991B1B' }; // Cancelled

    switch (type) {
      case 'INDIVIDUAL': return { bg: '#E5D3B3', text: '#4A3728' }; // Dusty Rose lighter
      case 'COUPLE': return { bg: '#DDBB99', text: '#5D4037' }; // Warm Tan
      case 'SUPERVISION': return { bg: '#B0C4DE', text: '#2F4F4F' }; // Steel Blue/Grey
      case 'EVALUATION': return { bg: '#E6E6FA', text: '#483D8B' }; // Lavender
      case 'PERSONAL': return { bg: '#FFF5F5', text: '#C53030' }; // Pale Red
      default: return { bg: '#F3E5F5', text: '#7B1FA2' };
    }
  };

  const holidayEvents = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const years = [currentYear - 1, currentYear, currentYear + 1];
    return years.flatMap(year => getHolidays(year)).map(h => ({
      id: `holiday-${h.date}-${h.name}`,
      title: h.name,
      start: h.date,
      allDay: true,
      backgroundColor: '#F1F5F9',
      textColor: '#64748B',
      borderColor: 'transparent',
      editable: false,
      display: 'block',
      extendedProps: { type: 'HOLIDAY' }
    }));
  }, []);

  const calendarEvents = useMemo(() => {
    const aptEvents = appointments.map((apt) => {
      const style = getEventStyle(apt.status, apt.type);
      const start = new Date(apt.date);
      const end = new Date(start.getTime() + (apt.duration || 60) * 60000);
      
      return {
        id: apt.id,
        title: apt.patient?.name || 'Consulta',
        start: start.toISOString(),
        end: end.toISOString(),
        backgroundColor: style.bg,
        borderColor: 'transparent',
        textColor: style.text,
        display: 'block',
        extendedProps: { ...apt }
      };
    });

    return [...aptEvents, ...holidayEvents];
  }, [appointments, holidayEvents]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      {/* Page Header */}
      <div className="flex justify-between items-center bg-white p-8 rounded-3xl border border-dusty-rose/30 shadow-sm">
        <div>
          <h1 className="text-3xl font-serif font-bold text-taupe-dark">Agenda Clínica</h1>
          <p className="text-taupe-text/70 mt-1 text-sm">Gerencie suas sessões e compromissos semanais.</p>
        </div>
        <button 
          onClick={() => {
            setSelectedAppointment(null);
            setSelectedDate(null);
            setIsModalOpen(true);
          }}
          className="bg-taupe-dark text-cream px-6 py-3 rounded-xl flex items-center space-x-2 hover:bg-taupe-light active:bg-taupe-dark transition-all shadow-md hover:shadow-lg"
        >
          <Plus size={20} />
          <span className="font-bold tracking-wide">Novo Agendamento</span>
        </button>
      </div>

      {/* Calendar Wrapper */}
      <div className="bg-white rounded-[2.5rem] border border-dusty-rose/30 shadow-sm overflow-hidden p-8">
        {loading && appointments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-40">
            <Loader2 className="animate-spin text-taupe-dark mb-4" size={32} />
            <p className="text-taupe-text/60 italic font-medium">Carregando agenda...</p>
          </div>
        ) : (
          <div className="relative z-0">
            <style dangerouslySetInnerHTML={{
              __html: `
                .fc {
                  --fc-border-color: rgba(186, 171, 155, 0.2);
                  --fc-button-bg-color: #FDF6F0;
                  --fc-button-border-color: rgba(186, 171, 155, 0.3);
                  --fc-button-text-color: #8B5E3C;
                  --fc-button-hover-bg-color: #BAAB9B;
                  --fc-button-hover-border-color: #BAAB9B;
                  --fc-button-hover-text-color: #FDF6F0;
                  --fc-button-active-bg-color: #8B5E3C;
                  --fc-button-active-border-color: #8B5E3C;
                  --fc-button-active-text-color: #FDF6F0;
                  --fc-today-bg-color: rgba(186, 171, 155, 0.1);
                  font-family: inherit;
                }
                .fc-toolbar-title {
                  font-family: 'Playfair Display', serif;
                  font-size: 1.5rem !important;
                  font-weight: 700 !important;
                  color: #4A3728;
                }
                .fc-col-header-cell-cushion {
                  color: #8B5E3C;
                  font-weight: 600;
                  font-size: 0.75rem;
                  text-transform: uppercase;
                  letter-spacing: 0.1em;
                  padding: 12px !important;
                }
                .fc-daygrid-day-number {
                  color: #4A3728;
                  padding: 8px !important;
                  font-size: 0.875rem !important;
                  font-weight: 600;
                }
                .fc-day-today {
                  background-color: rgba(186, 171, 155, 0.05) !important;
                }
                .fc-event {
                  border-radius: 8px !important;
                  padding: 4px 8px !important;
                  font-size: 0.75rem !important;
                  font-weight: 600 !important;
                  margin-bottom: 2px !important;
                  border: none !important;
                  box-shadow: 0 1px 2px rgba(0,0,0,0.05);
                  cursor: pointer;
                  transition: transform 0.2s;
                }
                .fc-event:hover {
                  transform: translateY(-1px);
                  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
                }
                .fc-button-primary {
                  border-radius: 12px !important;
                  font-size: 0.75rem !important;
                  font-weight: 700 !important;
                  text-transform: uppercase !important;
                  padding: 8px 16px !important;
                  letter-spacing: 0.05em !important;
                }
                .fc-prev-button, .fc-next-button {
                  background: transparent !important;
                  border: none !important;
                  box-shadow: none !important;
                  color: #8B5E3C !important;
                }
                .fc-prev-button:hover, .fc-next-button:hover {
                  background: rgba(186, 171, 155, 0.1) !important;
                }
                .fc-toolbar-chunk {
                  display: flex !important;
                  align-items: center !important;
                  gap: 8px !important;
                }
                .fc-button-group {
                  display: inline-flex !important;
                  gap: 8px !important;
                }
                .fc-button-group > .fc-button {
                  border-radius: 12px !important;
                  margin-left: 0 !important;
                }
                .fc-button-active {
                  color: #FDF6F0 !important;
                  border: none !important;
                  box-shadow: none !important;
                }
                .fc-scrollgrid {
                  border-radius: 1.5rem !important;
                  border-style: hidden !important;
                  overflow: hidden;
                }
                .fc-scrollgrid-section-header > td {
                   border-top-left-radius: 1.5rem;
                   border-top-right-radius: 1.5rem;
                }
              `
            }} />
            <FullCalendar
              ref={calendarRef}
              plugins={[dayGridPlugin, timeGridPlugin, listPlugin, interactionPlugin]}
              initialView="dayGridMonth"
              headerToolbar={{
                left: "prev,next today",
                center: "title",
                right: "dayGridMonth,timeGridWeek,timeGridDay,listWeek",
              }}
              buttonText={{
                today: "Hoje",
                month: "Mês",
                week: "Semana",
                day: "Dia",
                list: "Lista",
              }}
              locale="pt-br"
              events={calendarEvents}
              eventClick={handleEventClick}
              dateClick={handleDateClick}
              editable={false}
              nowIndicator={true}
              dayMaxEvents={3}
              height="auto"
              eventTimeFormat={{
                hour: 'numeric',
                minute: '2-digit',
                meridiem: false,
                hour12: false
              }}
              eventContent={(arg) => {
                const isHoliday = arg.event.extendedProps.type === 'HOLIDAY';
                
                if (isHoliday) {
                  return (
                    <div className="flex items-center gap-1 overflow-hidden px-1">
                      <span className="truncate italic opacity-80">{arg.event.title}</span>
                    </div>
                  );
                }

                const timeStr = arg.timeText;
                const displayTime = timeStr.endsWith(':00') ? timeStr.split(':')[0] : timeStr;
                return (
                  <div className="flex items-center gap-1 overflow-hidden">
                    <span className="font-bold shrink-0">{displayTime}h</span>
                    <span className="shrink-0 opacity-50">-</span>
                    <span className="truncate">{arg.event.title}</span>
                  </div>
                );
              }}
            />
          </div>
        )}
      </div>

      <AppointmentModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedDate(null);
        }}
        appointmentToEdit={selectedAppointment}
        initialDate={selectedDate}
        onSuccess={loadAppointments}
      />

      <AppointmentDetailsModal
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
        appointment={selectedAppointment}
        onUpdate={(appt) => {
          setSelectedAppointment(appt);
          loadAppointments();
        }}
        onDelete={handleDelete}
        onEdit={(appt) => {
          setIsDetailsOpen(false);
          setSelectedAppointment(appt);
          setIsModalOpen(true);
        }}
      />
    </div>
  );
}
