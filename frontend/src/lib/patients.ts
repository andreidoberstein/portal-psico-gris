import { fetchApi } from "./api";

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
  createdAt: string;
  _count?: {
    appointments: number;
  };
};

export const patientsService = {
  getAll: async (): Promise<Patient[]> => {
    // Basic getAll for the sidebar, could be expanded with filters/pagination
    return fetchApi("/patients?take=100");
  },

  getStats: async () => {
    return fetchApi("/patients/stats");
  },

  getById: async (id: string): Promise<Patient> => {
    return fetchApi(`/patients/${id}`);
  }
};
