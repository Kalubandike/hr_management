import axiosInstance from '@/helpers/axiosInstance';
import { handleAPIError } from './userAppService';
import { Contrat } from '@/types/user_app';

export interface ContractNotificationRequest {
  contractIds: number[];
  message?: string;
  recipients?: string[];
  type: 'contract_expiry' | 'contract_expired' | 'contract_renewal';
}

export interface ContractNotificationResponse {
  id: number;
  message: string;
  sent_at: string;
  recipients: string[];
  contract_count: number;
}

export interface ContractExpirationAlert {
  id: number;
  contract_id: number;
  alert_type: 'expiring_soon' | 'expired' | 'renewal_due';
  days_until_expiry: number;
  created_at: string;
  is_acknowledged: boolean;
  contract?: Contrat;
}

class ContractNotificationService {
  private readonly API_BASE = '/api/notifications/contracts/';

  /**
   * Send expiration notifications for contracts
   */
  async sendExpirationNotifications(request: ContractNotificationRequest): Promise<ContractNotificationResponse> {
    try {
      const response = await axiosInstance.post(`${this.API_BASE}expiry/`, request);
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  }

  /**
   * Get all contract expiration alerts
   */
  async getExpirationAlerts(acknowledged?: boolean): Promise<ContractExpirationAlert[]> {
    try {
      const params = acknowledged !== undefined ? { acknowledged } : {};
      const response = await axiosInstance.get(`${this.API_BASE}expiration-alerts/`, { params });
      return response.data.results || response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  }

  /**
   * Acknowledge a contract expiration alert
   */
  async acknowledgeAlert(alertId: number): Promise<ContractExpirationAlert> {
    try {
      const response = await axiosInstance.patch(`${this.API_BASE}expiration-alerts/${alertId}/acknowledge/`);
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  }

  /**
   * Create expiration alerts for contracts
   */
  async createExpirationAlerts(contractIds: number[]): Promise<ContractExpirationAlert[]> {
    try {
      const response = await axiosInstance.post(`${this.API_BASE}expiration-alerts/create/`, {
        contract_ids: contractIds
      });
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  }

  /**
   * Get contracts expiring within specified days
   */
  async getExpiringContracts(days: number = 30): Promise<Contrat[]> {
    try {
      const response = await axiosInstance.get(`${this.API_BASE}expiring/`, {
        params: { days }
      });
      return response.data.results || response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  }

  /**
   * Schedule automatic contract notifications
   */
  async scheduleNotifications(config: {
    enabled: boolean;
    days_before_expiry: number[];
    recipients: string[];
    frequency: 'daily' | 'weekly';
  }): Promise<{ success: boolean; message: string }> {
    try {
      const response = await axiosInstance.post(`${this.API_BASE}schedule/`, config);
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  }

  /**
   * Get contract notification settings
   */
  async getNotificationSettings(): Promise<{
    enabled: boolean;
    days_before_expiry: number[];
    recipients: string[];
    frequency: 'daily' | 'weekly';
  }> {
    try {
      const response = await axiosInstance.get(`${this.API_BASE}settings/`);
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  }

  /**
   * Update contract notification settings
   */
  async updateNotificationSettings(settings: {
    enabled: boolean;
    days_before_expiry: number[];
    recipients: string[];
    frequency: 'daily' | 'weekly';
  }): Promise<{ success: boolean; message: string }> {
    try {
      const response = await axiosInstance.put(`${this.API_BASE}settings/`, settings);
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  }
}

export const contractNotificationService = new ContractNotificationService();
export default contractNotificationService;