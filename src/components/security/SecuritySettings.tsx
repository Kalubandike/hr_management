import React, { useState, useEffect } from 'react';
import { Card } from 'primereact/card';
import { InputNumber } from 'primereact/inputnumber';
import { Button } from 'primereact/button';
import { InputSwitch } from 'primereact/inputswitch';
import { Divider } from 'primereact/divider';
import { Message } from 'primereact/message';
import { useTranslation } from 'react-i18next';
import { useSecurity } from '@/contexts/SecurityContext';
import { useToast } from '@/hooks/useToast';

interface SecurityConfig {
  // Brute force protection
  maxLoginAttempts: number;
  lockoutDuration: number; // in minutes
  attemptWindow: number; // in minutes
  
  // Rate limiting
  maxRequestsPerMinute: number;
  rateLimitWindow: number; // in minutes
  
  // Session security
  maxConcurrentSessions: number;
  sessionTimeout: number; // in minutes
  
  // Features
  enableBruteForceProtection: boolean;
  enableRateLimit: boolean;
  enableSecureCache: boolean;
  enableDataEncryption: boolean;
}

const SecuritySettings: React.FC = () => {
  const { t } = useTranslation();
  const { securityConfig, isInitialized } = useSecurity();
  const { showToast } = useToast();
  
  const [config, setConfig] = useState<SecurityConfig>({
    maxLoginAttempts: 5,
    lockoutDuration: 15,
    attemptWindow: 60,
    maxRequestsPerMinute: 60,
    rateLimitWindow: 1,
    maxConcurrentSessions: 3,
    sessionTimeout: 30,
    enableBruteForceProtection: true,
    enableRateLimit: true,
    enableSecureCache: true,
    enableDataEncryption: true,
  });
  
  const [hasChanges, setHasChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Load current configuration
  useEffect(() => {
    if (isInitialized && securityConfig) {
      setConfig({
        maxLoginAttempts: securityConfig.MAX_LOGIN_ATTEMPTS || 5,
        lockoutDuration: (securityConfig.LOCKOUT_DURATION || 15 * 60 * 1000) / (60 * 1000),
        attemptWindow: (securityConfig.ATTEMPT_WINDOW || 60 * 60 * 1000) / (60 * 1000),
        maxRequestsPerMinute: securityConfig.MAX_REQUESTS_PER_MINUTE || 60,
        rateLimitWindow: (securityConfig.RATE_LIMIT_WINDOW || 60 * 1000) / (60 * 1000),
        maxConcurrentSessions: securityConfig.MAX_CONCURRENT_SESSIONS || 3,
        sessionTimeout: (securityConfig.SESSION_TIMEOUT || 30 * 60 * 1000) / (60 * 1000),
        enableBruteForceProtection: true,
        enableRateLimit: true,
        enableSecureCache: true,
        enableDataEncryption: true,
      });
    }
  }, [isInitialized, securityConfig]);

  const handleConfigChange = (field: keyof SecurityConfig, value: any) => {
    setConfig(prev => ({
      ...prev,
      [field]: value
    }));
    setHasChanges(true);
  };

  const handleSave = async () => {
    setIsSaving(true);
    
    try {
      // In a real application, this would save to the backend
      // For now, we'll save to localStorage as a demo
      const configToSave = {
        MAX_LOGIN_ATTEMPTS: config.maxLoginAttempts,
        LOCKOUT_DURATION: config.lockoutDuration * 60 * 1000,
        ATTEMPT_WINDOW: config.attemptWindow * 60 * 1000,
        MAX_REQUESTS_PER_MINUTE: config.maxRequestsPerMinute,
        RATE_LIMIT_WINDOW: config.rateLimitWindow * 60 * 1000,
        MAX_CONCURRENT_SESSIONS: config.maxConcurrentSessions,
        SESSION_TIMEOUT: config.sessionTimeout * 60 * 1000,
        ENABLE_BRUTE_FORCE_PROTECTION: config.enableBruteForceProtection,
        ENABLE_RATE_LIMIT: config.enableRateLimit,
        ENABLE_SECURE_CACHE: config.enableSecureCache,
        ENABLE_DATA_ENCRYPTION: config.enableDataEncryption,
      };
      
      localStorage.setItem('security_config', JSON.stringify(configToSave));
      
      setHasChanges(false);
      
      showToast(
        'success',
        'Settings Saved',
        'Security settings have been updated successfully.',
        3000
      );
    } catch (error) {
      console.error('Failed to save security settings:', error);
      showToast(
        'error',
        'Save Failed',
        'Failed to save security settings. Please try again.',
        5000
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    setConfig({
      maxLoginAttempts: 5,
      lockoutDuration: 15,
      attemptWindow: 60,
      maxRequestsPerMinute: 60,
      rateLimitWindow: 1,
      maxConcurrentSessions: 3,
      sessionTimeout: 30,
      enableBruteForceProtection: true,
      enableRateLimit: true,
      enableSecureCache: true,
      enableDataEncryption: true,
    });
    setHasChanges(true);
  };

  if (!isInitialized) {
    return (
      <Card title="Security Settings">
        <div className="text-center p-4">
          <i className="pi pi-spin pi-spinner text-2xl" />
          <p className="mt-2">Loading security settings...</p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card title="Security Configuration" subTitle="Configure security policies and thresholds">
        <div className="space-y-4">
          {/* Feature Toggles */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Security Features</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center justify-between p-3 border rounded">
                <div>
                  <label className="font-medium">Brute Force Protection</label>
                  <p className="text-sm text-muted-foreground">Protect against login attacks</p>
                </div>
                <InputSwitch
                  checked={config.enableBruteForceProtection}
                  onChange={(e) => handleConfigChange('enableBruteForceProtection', e.value)}
                />
              </div>
              
              <div className="flex items-center justify-between p-3 border rounded">
                <div>
                  <label className="font-medium">Rate Limiting</label>
                  <p className="text-sm text-muted-foreground">Limit request frequency</p>
                </div>
                <InputSwitch
                  checked={config.enableRateLimit}
                  onChange={(e) => handleConfigChange('enableRateLimit', e.value)}
                />
              </div>
              
              <div className="flex items-center justify-between p-3 border rounded">
                <div>
                  <label className="font-medium">Secure Caching</label>
                  <p className="text-sm text-muted-foreground">Encrypt cached data</p>
                </div>
                <InputSwitch
                  checked={config.enableSecureCache}
                  onChange={(e) => handleConfigChange('enableSecureCache', e.value)}
                />
              </div>
              
              <div className="flex items-center justify-between p-3 border rounded">
                <div>
                  <label className="font-medium">Data Encryption</label>
                  <p className="text-sm text-muted-foreground">Encrypt sensitive data</p>
                </div>
                <InputSwitch
                  checked={config.enableDataEncryption}
                  onChange={(e) => handleConfigChange('enableDataEncryption', e.value)}
                />
              </div>
            </div>
          </div>

          <Divider />

          {/* Brute Force Protection Settings */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Brute Force Protection</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block font-medium mb-2">Max Login Attempts</label>
                <InputNumber
                  value={config.maxLoginAttempts}
                  onValueChange={(e) => handleConfigChange('maxLoginAttempts', e.value || 5)}
                  min={1}
                  max={20}
                  className="w-full"
                  disabled={!config.enableBruteForceProtection}
                />
                <small className="text-muted-foreground">Number of failed attempts before lockout</small>
              </div>
              
              <div>
                <label className="block font-medium mb-2">Lockout Duration (minutes)</label>
                <InputNumber
                  value={config.lockoutDuration}
                  onValueChange={(e) => handleConfigChange('lockoutDuration', e.value || 15)}
                  min={1}
                  max={1440}
                  className="w-full"
                  disabled={!config.enableBruteForceProtection}
                />
                <small className="text-muted-foreground">How long to lock the account</small>
              </div>
              
              <div>
                <label className="block font-medium mb-2">Attempt Window (minutes)</label>
                <InputNumber
                  value={config.attemptWindow}
                  onValueChange={(e) => handleConfigChange('attemptWindow', e.value || 60)}
                  min={1}
                  max={1440}
                  className="w-full"
                  disabled={!config.enableBruteForceProtection}
                />
                <small className="text-muted-foreground">Time window to count attempts</small>
              </div>
            </div>
          </div>

          <Divider />

          {/* Rate Limiting Settings */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Rate Limiting</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-medium mb-2">Max Requests per Minute</label>
                <InputNumber
                  value={config.maxRequestsPerMinute}
                  onValueChange={(e) => handleConfigChange('maxRequestsPerMinute', e.value || 60)}
                  min={1}
                  max={1000}
                  className="w-full"
                  disabled={!config.enableRateLimit}
                />
                <small className="text-muted-foreground">Maximum requests allowed per minute</small>
              </div>
              
              <div>
                <label className="block font-medium mb-2">Rate Limit Window (minutes)</label>
                <InputNumber
                  value={config.rateLimitWindow}
                  onValueChange={(e) => handleConfigChange('rateLimitWindow', e.value || 1)}
                  min={1}
                  max={60}
                  className="w-full"
                  disabled={!config.enableRateLimit}
                />
                <small className="text-muted-foreground">Time window for rate limiting</small>
              </div>
            </div>
          </div>

          <Divider />

          {/* Session Management Settings */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Session Management</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-medium mb-2">Max Concurrent Sessions</label>
                <InputNumber
                  value={config.maxConcurrentSessions}
                  onValueChange={(e) => handleConfigChange('maxConcurrentSessions', e.value || 3)}
                  min={1}
                  max={10}
                  className="w-full"
                />
                <small className="text-muted-foreground">Maximum sessions per user</small>
              </div>
              
              <div>
                <label className="block font-medium mb-2">Session Timeout (minutes)</label>
                <InputNumber
                  value={config.sessionTimeout}
                  onValueChange={(e) => handleConfigChange('sessionTimeout', e.value || 30)}
                  min={5}
                  max={480}
                  className="w-full"
                />
                <small className="text-muted-foreground">Inactivity timeout</small>
              </div>
            </div>
          </div>

          {/* Warning Message */}
          {hasChanges && (
            <Message
              severity="warn"
              text="You have unsaved changes. Please save your configuration to apply the new settings."
              className="w-full"
            />
          )}

          {/* Action Buttons */}
          <div className="flex justify-between pt-4">
            <Button
              label="Reset to Defaults"
              icon="pi pi-refresh"
              severity="secondary"
              outlined
              onClick={handleReset}
            />
            
            <div className="flex gap-2">
              <Button
                label="Save Configuration"
                icon="pi pi-save"
                loading={isSaving}
                disabled={!hasChanges || isSaving}
                onClick={handleSave}
              />
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default SecuritySettings;