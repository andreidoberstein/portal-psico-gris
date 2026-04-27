import { fetchApi } from "./api";

export type AppointmentStatus = 'SCHEDULED' | 'CONFIRMED' | 'DONE' | 'CANCELLED';
export type AppointmentType = 'INDIVIDUAL' | 'COUPLE' | 'SUPERVISION' | 'EVALUATION' | 'PERSONAL';

export interface Appointment {
  id: string;
  patientId: string;
  patient?: {
    id: string;
    name: string;
  };
  date: string;
  duration: number;
  type: AppointmentType;
  description?: string;
  status: AppointmentStatus;
  value: number;
  paymentStatus: 'PENDING' | 'PAID' | 'OVERDUE' | 'WAIVED';
  paymentDate?: string;
  paymentMethod?: string;
}

export interface CreateAppointmentDto {
  patientId: string;
  date: string;
  duration?: number;
  type: string;
  description?: string;
  status?: string;
  value?: number;
}

export const appointmentsService = {
  findAll: async () => {
    return fetchApi("/appointments");
  },
  
  create: async (data: CreateAppointmentDto) => {
    return fetchApi("/appointments", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },
  
  update: async (id: string, data: Partial<CreateAppointmentDto>) => {
    return fetchApi(`/appointments/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },
  
  remove: async (id: string) => {
    return fetchApi(`/appointments/${id}`, {
      method: "DELETE",
    });
  },
};
