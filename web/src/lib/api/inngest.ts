const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export interface TriggerResponse {
  success: boolean;
  message?: string;
  eventId?: string;
  error?: string;
}

export interface UserRegistrationData {
  userId: string;
  email: string;
  name: string;
}

export interface DataProcessingData {
  recordId: string;
  type: string;
  payload: Record<string, any>;
}

export interface ReportGenerationData {
  reportId: string;
  userId: string;
  reportType: string;
  dateRange?: {
    start: string;
    end: string;
  };
}

export const inngestAPI = {
  async triggerUserRegistration(userData: UserRegistrationData): Promise<TriggerResponse> {
    const response = await fetch(`${API_URL}/api/trigger/user/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to trigger workflow');
    }

    return response.json();
  },

  async triggerDataProcessing(data: DataProcessingData): Promise<TriggerResponse> {
    const response = await fetch(`${API_URL}/api/trigger/data/process`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to process data');
    }

    return response.json();
  },

  async triggerReportGeneration(data: ReportGenerationData): Promise<TriggerResponse> {
    const response = await fetch(`${API_URL}/api/trigger/report/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to generate report');
    }

    return response.json();
  },
};