import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { 
  Employe, 
  Contrat, 
  Document, 
  User, 
  Group, 
  Service, 
  Poste,
  AuditLog,
  SalaryCalculation 
} from '@/types/user_app';

// Employee slice state
interface EmployeeState {
  employees: Employe[];
  currentEmployee: Employe | null;
  loading: boolean;
  error: string | null;
  filters: {
    search: string;
    serviceId: number | null;
    posteId: number | null;
    statut_emploi: string | null;
  };
  statistics: {
    total: number;
    active: number;
    inactive: number;
    by_service: Array<{ service: string; count: number }>;
    by_status: Array<{ status: string; count: number }>;
  } | null;
}

const initialEmployeeState: EmployeeState = {
  employees: [],
  currentEmployee: null,
  loading: false,
  error: null,
  filters: {
    search: '',
    serviceId: null,
    posteId: null,
    statut_emploi: null,
  },
  statistics: null,
};

export const employeeSlice = createSlice({
  name: 'employees',
  initialState: initialEmployeeState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setEmployees: (state, action: PayloadAction<Employe[]>) => {
      state.employees = action.payload;
    },
    setCurrentEmployee: (state, action: PayloadAction<Employe | null>) => {
      state.currentEmployee = action.payload;
    },
    addEmployee: (state, action: PayloadAction<Employe>) => {
      state.employees.push(action.payload);
    },
    updateEmployee: (state, action: PayloadAction<Employe>) => {
      const index = state.employees.findIndex(emp => emp.id === action.payload.id);
      if (index !== -1) {
        state.employees[index] = action.payload;
      }
      if (state.currentEmployee?.id === action.payload.id) {
        state.currentEmployee = action.payload;
      }
    },
    removeEmployee: (state, action: PayloadAction<number>) => {
      state.employees = state.employees.filter(emp => emp.id !== action.payload);
      if (state.currentEmployee?.id === action.payload) {
        state.currentEmployee = null;
      }
    },
    setFilters: (state, action: PayloadAction<Partial<EmployeeState['filters']>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = initialEmployeeState.filters;
    },
    setStatistics: (state, action: PayloadAction<EmployeeState['statistics']>) => {
      state.statistics = action.payload;
    },
  },
});

// Contract slice state
interface ContractState {
  contracts: Contrat[];
  currentContract: Contrat | null;
  loading: boolean;
  error: string | null;
  salaryCalculation: SalaryCalculation | null;
  calculationLoading: boolean;
}

const initialContractState: ContractState = {
  contracts: [],
  currentContract: null,
  loading: false,
  error: null,
  salaryCalculation: null,
  calculationLoading: false,
};

export const contractSlice = createSlice({
  name: 'contracts',
  initialState: initialContractState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setContracts: (state, action: PayloadAction<Contrat[]>) => {
      state.contracts = action.payload;
    },
    setCurrentContract: (state, action: PayloadAction<Contrat | null>) => {
      state.currentContract = action.payload;
    },
    addContract: (state, action: PayloadAction<Contrat>) => {
      state.contracts.push(action.payload);
    },
    updateContract: (state, action: PayloadAction<Contrat>) => {
      const index = state.contracts.findIndex(contract => contract.id === action.payload.id);
      if (index !== -1) {
        state.contracts[index] = action.payload;
      }
      if (state.currentContract?.id === action.payload.id) {
        state.currentContract = action.payload;
      }
    },
    removeContract: (state, action: PayloadAction<number>) => {
      state.contracts = state.contracts.filter(contract => contract.id !== action.payload);
      if (state.currentContract?.id === action.payload) {
        state.currentContract = null;
      }
    },
    setSalaryCalculation: (state, action: PayloadAction<SalaryCalculation | null>) => {
      state.salaryCalculation = action.payload;
    },
    setCalculationLoading: (state, action: PayloadAction<boolean>) => {
      state.calculationLoading = action.payload;
    },
  },
});

// Document slice state
interface DocumentState {
  documents: Document[];
  currentDocument: Document | null;
  loading: boolean;
  error: string | null;
  uploadProgress: number;
  expiringDocuments: Document[];
}

const initialDocumentState: DocumentState = {
  documents: [],
  currentDocument: null,
  loading: false,
  error: null,
  uploadProgress: 0,
  expiringDocuments: [],
};

export const documentSlice = createSlice({
  name: 'documents',
  initialState: initialDocumentState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setDocuments: (state, action: PayloadAction<Document[]>) => {
      state.documents = action.payload;
    },
    setCurrentDocument: (state, action: PayloadAction<Document | null>) => {
      state.currentDocument = action.payload;
    },
    addDocument: (state, action: PayloadAction<Document>) => {
      state.documents.push(action.payload);
    },
    updateDocument: (state, action: PayloadAction<Document>) => {
      const index = state.documents.findIndex(doc => doc.id === action.payload.id);
      if (index !== -1) {
        state.documents[index] = action.payload;
      }
      if (state.currentDocument?.id === action.payload.id) {
        state.currentDocument = action.payload;
      }
    },
    removeDocument: (state, action: PayloadAction<number>) => {
      state.documents = state.documents.filter(doc => doc.id !== action.payload);
      if (state.currentDocument?.id === action.payload) {
        state.currentDocument = null;
      }
    },
    setUploadProgress: (state, action: PayloadAction<number>) => {
      state.uploadProgress = action.payload;
    },
    setExpiringDocuments: (state, action: PayloadAction<Document[]>) => {
      state.expiringDocuments = action.payload;
    },
  },
});

// RBAC slice state
interface RBACState {
  groups: Group[];
  users: User[];
  currentGroup: Group | null;
  currentUser: User | null;
  loading: boolean;
  error: string | null;
  permissionMatrix: {
    groups: Group[];
    permissions: any[];
    matrix: Record<string, Record<string, boolean>>;
  } | null;
}

const initialRBACState: RBACState = {
  groups: [],
  users: [],
  currentGroup: null,
  currentUser: null,
  loading: false,
  error: null,
  permissionMatrix: null,
};

export const rbacSlice = createSlice({
  name: 'rbac',
  initialState: initialRBACState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setGroups: (state, action: PayloadAction<Group[]>) => {
      state.groups = action.payload;
    },
    setUsers: (state, action: PayloadAction<User[]>) => {
      state.users = action.payload;
    },
    setCurrentGroup: (state, action: PayloadAction<Group | null>) => {
      state.currentGroup = action.payload;
    },
    setCurrentUser: (state, action: PayloadAction<User | null>) => {
      state.currentUser = action.payload;
    },
    addGroup: (state, action: PayloadAction<Group>) => {
      state.groups.push(action.payload);
    },
    updateGroup: (state, action: PayloadAction<Group>) => {
      const index = state.groups.findIndex(group => group.id === action.payload.id);
      if (index !== -1) {
        state.groups[index] = action.payload;
      }
      if (state.currentGroup?.id === action.payload.id) {
        state.currentGroup = action.payload;
      }
    },
    removeGroup: (state, action: PayloadAction<number>) => {
      state.groups = state.groups.filter(group => group.id !== action.payload);
      if (state.currentGroup?.id === action.payload) {
        state.currentGroup = null;
      }
    },
    addUser: (state, action: PayloadAction<User>) => {
      state.users.push(action.payload);
    },
    updateUser: (state, action: PayloadAction<User>) => {
      const index = state.users.findIndex(user => user.id === action.payload.id);
      if (index !== -1) {
        state.users[index] = action.payload;
      }
      if (state.currentUser?.id === action.payload.id) {
        state.currentUser = action.payload;
      }
    },
    removeUser: (state, action: PayloadAction<number>) => {
      state.users = state.users.filter(user => user.id !== action.payload);
      if (state.currentUser?.id === action.payload) {
        state.currentUser = null;
      }
    },
    setPermissionMatrix: (state, action: PayloadAction<RBACState['permissionMatrix']>) => {
      state.permissionMatrix = action.payload;
    },
  },
});

// Organization slice state (Services and Postes)
interface OrganizationState {
  services: Service[];
  postes: Poste[];
  currentService: Service | null;
  currentPoste: Poste | null;
  loading: boolean;
  error: string | null;
}

const initialOrganizationState: OrganizationState = {
  services: [],
  postes: [],
  currentService: null,
  currentPoste: null,
  loading: false,
  error: null,
};

export const organizationSlice = createSlice({
  name: 'organization',
  initialState: initialOrganizationState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setServices: (state, action: PayloadAction<Service[]>) => {
      state.services = action.payload;
    },
    setPostes: (state, action: PayloadAction<Poste[]>) => {
      state.postes = action.payload;
    },
    setCurrentService: (state, action: PayloadAction<Service | null>) => {
      state.currentService = action.payload;
    },
    setCurrentPoste: (state, action: PayloadAction<Poste | null>) => {
      state.currentPoste = action.payload;
    },
    addService: (state, action: PayloadAction<Service>) => {
      state.services.push(action.payload);
    },
    updateService: (state, action: PayloadAction<Service>) => {
      const index = state.services.findIndex(service => service.id === action.payload.id);
      if (index !== -1) {
        state.services[index] = action.payload;
      }
      if (state.currentService?.id === action.payload.id) {
        state.currentService = action.payload;
      }
    },
    removeService: (state, action: PayloadAction<number>) => {
      state.services = state.services.filter(service => service.id !== action.payload);
      // Also remove related postes
      state.postes = state.postes.filter(poste => poste.service_id !== action.payload);
      if (state.currentService?.id === action.payload) {
        state.currentService = null;
      }
    },
    addPoste: (state, action: PayloadAction<Poste>) => {
      state.postes.push(action.payload);
    },
    updatePoste: (state, action: PayloadAction<Poste>) => {
      const index = state.postes.findIndex(poste => poste.id === action.payload.id);
      if (index !== -1) {
        state.postes[index] = action.payload;
      }
      if (state.currentPoste?.id === action.payload.id) {
        state.currentPoste = action.payload;
      }
    },
    removePoste: (state, action: PayloadAction<number>) => {
      state.postes = state.postes.filter(poste => poste.id !== action.payload);
      if (state.currentPoste?.id === action.payload) {
        state.currentPoste = null;
      }
    },
  },
});

// Audit slice state
interface AuditState {
  logs: AuditLog[];
  loading: boolean;
  error: string | null;
  filters: {
    user_id: number | null;
    action: string | null;
    resource: string | null;
    start_date: string | null;
    end_date: string | null;
  };
}

const initialAuditState: AuditState = {
  logs: [],
  loading: false,
  error: null,
  filters: {
    user_id: null,
    action: null,
    resource: null,
    start_date: null,
    end_date: null,
  },
};

export const auditSlice = createSlice({
  name: 'audit',
  initialState: initialAuditState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setLogs: (state, action: PayloadAction<AuditLog[]>) => {
      state.logs = action.payload;
    },
    addLog: (state, action: PayloadAction<AuditLog>) => {
      state.logs.unshift(action.payload); // Add to beginning for chronological order
    },
    setFilters: (state, action: PayloadAction<Partial<AuditState['filters']>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = initialAuditState.filters;
    },
  },
});

// Export actions
export const employeeActions = employeeSlice.actions;
export const contractActions = contractSlice.actions;
export const documentActions = documentSlice.actions;
export const rbacActions = rbacSlice.actions;
export const organizationActions = organizationSlice.actions;
export const auditActions = auditSlice.actions;

// Export reducers
export const employeeReducer = employeeSlice.reducer;
export const contractReducer = contractSlice.reducer;
export const documentReducer = documentSlice.reducer;
export const rbacReducer = rbacSlice.reducer;
export const organizationReducer = organizationSlice.reducer;
export const auditReducer = auditSlice.reducer;