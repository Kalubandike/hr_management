import axiosInstance from '@/helpers/axiosInstance';
import { handleAPIError } from './userAppService';
import { Document } from '@/types/user_app';

export interface NotificationRequest {
  documentIds: number[];
  message?: string;
  recipients?: string[];
  type: 'document_expiry' | 'document_expired' | 'document_renewal';
}

export interface NotificationResponse {
  id: number;
  message: string;
  sent_at: string;
  recipients: string[];
  document_count: number;
}

export interface ExpirationAlert {
  id: number;
  document_id: number;
  alert_type: 'expiring_soon' | 'expired' | 'renewal_due';
  days_until_expiry: number;
  created_at: string;
  is_acknowledged: boolean;
  document?: Document;
}

class NotificationService {
  private readonly API_BASE = '/api/notifications/';

  /**
   * Send expiration notifications for documents
   */
  async sendExpirationNotifications(request: NotificationRequest): Promise<NotificationResponse> {
    try {
      const response = await axiosInstance.post(`${this.API_BASE}document-expiry/`, request);
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  }

  /**
   * Get all expiration alerts
   */
  async getExpirationAlerts(acknowledged?: boolean): Promise<ExpirationAlert[]> {
    try {
      const params = acknowledged !== undefined ? { acknowledged } : {};
      const response = await axiosInstance.get(`${this.API_BASE}expiration-alerts/`, { params });
      return response.data.results || response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  }

  /**
   * Acknowledge an expiration alert
   */
  async acknowledgeAlert(alertId: number): Promise<ExpirationAlert> {
    try {
      const response = await axiosInstance.patch(`${this.API_BASE}expiration-alerts/${alertId}/acknowledge/`);
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  }

  /**
   * Create expiration alerts for documents
   */
  async createExpirationAlerts(documentIds: number[]): Promise<ExpirationAlert[]> {
    try {
      const response = await axiosInstance.post(`${this.API_BASE}expiration-alerts/create/`, {
        document_ids: documentIds
      });
      return response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  }

  /**
   * Get documents expiring within specified days
   */
  async getExpiringDocuments(days: number = 30): Promise<Document[]> {
    try {
      const response = await axiosInstance.get(`${this.API_BASE}expiring-documents/`, {
        params: { days }
      });
      return response.data.results || response.data;
    } catch (error) {
      return handleAPIError(error);
    }
  }

  /**
   * Get notification settings
   */
  async getNotificationSettings(): Promise<{
    enabled: boolean;
    days_before_expiry: number[];
    recipients: string[];
    frequency: 'daily' | 'weekly';
    auto_create_alerts?: boolean;
    email_enabled?: boolean;
    sms_enabled?: boolean;
  }> {
    try {
      const response = await axiosInstance.get(`${this.API_BASE}settings/`);
      return response.data;
    } catch (error) {
      throw handleAPIError(error);
    }
  }

  /**
   * Update notification settings
   */
  async updateNotificationSettings(settings: {
    enabled: boolean;
    days_before_expiry: number[];
    recipients: string[];
    frequency: 'daily' | 'weekly';
    auto_create_alerts?: boolean;
    email_enabled?: boolean;
    sms_enabled?: boolean;
  }): Promise<void> {
    try {
      await axiosInstance.put(`${this.API_BASE}settings/`, settings);
    } catch (error) {
      throw handleAPIError(error);
    }
  }

  /**
   * Schedule automatic notifications
   */
  async scheduleNotifications(config: {
    enabled: boolean;
    days_before_expiry: number[];
    recipients: string[];
    frequency: 'daily' | 'weekly';
  }): Promise<void> {
    try {
      await axiosInstance.post(`${this.API_BASE}schedule/`, config);
    } catch (error) {
      throw handleAPIError(error);
    }
  }
}

export const notificationService = new NotificationService();
export default notificationService;