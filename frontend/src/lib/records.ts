import { fetchApi } from "./api";

export interface ClinicalSession {
  id: string;
  medicalRecordId: string;
  date: string;
  duration: number;
  complaint?: string;
  content?: string;
  mood?: string;
  behavior?: string;
  cognition?: string;
  interventions?: string;
  therapeuticPlan?: string;
  status: 'DRAFT' | 'IN_PROGRESS' | 'FINALIZED';
  createdAt: string;
  updatedAt: string;
  medicalRecord?: {
    patient: {
      name: string;
    }
  }
}

export interface MedicalRecord {
  id: string;
  patientId: string;
  sessions: ClinicalSession[];
  createdAt: string;
  updatedAt: string;
}

export const recordsService = {
  getByPatient: async (patientId: string): Promise<MedicalRecord> => {
    return fetchApi(`/medical-records/patient/${patientId}`);
  },

  getSession: async (sessionId: string): Promise<ClinicalSession> => {
    return fetchApi(`/sessions/${sessionId}`);
  },

  createSession: async (medicalRecordId: string): Promise<ClinicalSession> => {
    return fetchApi('/sessions', {
      method: 'POST',
      body: JSON.stringify({ medicalRecordId }),
    });
  },

  updateSession: async (sessionId: string, data: Partial<ClinicalSession>): Promise<ClinicalSession> => {
    return fetchApi(`/sessions/${sessionId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  finalizeSession: async (sessionId: string): Promise<ClinicalSession> => {
    return fetchApi(`/sessions/${sessionId}/finalize`, {
      method: 'POST',
    });
  }
};
