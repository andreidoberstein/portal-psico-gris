import { fetchApi } from "./api";

export interface FinancialDashboardMetrics {
  realized: number;
  projected: number;
  goal: number;
  monthlyPerformance: { month: number; amount: number }[];
  semiRealized: number;
  semiProjected: number;
  annualRealized: number;
  annualProjected: number;
}

export const financialService = {
  getDashboard: async (month: number, year: number): Promise<FinancialDashboardMetrics> => {
    return fetchApi(`/financial/dashboard?month=${month}&year=${year}`);
  },

  getAppointments: async (params: { start?: string; end?: string; status?: string; cursor?: string; take?: number }) => {
    const { start, end, status, cursor, take } = params;
    const query = new URLSearchParams();
    if (start) query.append("start", start);
    if (end) query.append("end", end);
    if (status) query.append("status", status);
    if (cursor) query.append("cursor", cursor);
    if (take) query.append("take", take.toString());
    return fetchApi(`/financial/appointments?${query.toString()}`);
  },

  updatePayment: async (id: string, data: { paymentStatus: string; paymentMethod?: string }) => {
    return fetchApi(`/financial/appointments/${id}/payment`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  upsertGoal: async (data: { type: string; amount: number; month?: number; year: number }) => {
    return fetchApi("/financial/goals", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },
};
