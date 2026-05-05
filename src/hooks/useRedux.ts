import { useDispatch, useSelector, TypedUseSelectorHook } from 'react-redux';
import type { RootState, AppDispatch } from '@/store';

// Use throughout your app instead of plain `useDispatch` and `useSelector`
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

// Selectors for user app modules
export const useEmployeeSelector = () => useAppSelector(state => state.employees);
export const useContractSelector = () => useAppSelector(state => state.contracts);
export const useDocumentSelector = () => useAppSelector(state => state.documents);
export const useRBACSelector = () => useAppSelector(state => state.rbac);
export const useOrganizationSelector = () => useAppSelector(state => state.organization);
export const useAuditSelector = () => useAppSelector(state => state.audit);

// Computed selectors
export const useEmployeeFilters = () => {
  return useAppSelector(state => {
    const { employees, filters } = state.employees;
    
    let filteredEmployees = employees;
    
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filteredEmployees = filteredEmployees.filter(emp => 
        emp.nom.toLowerCase().includes(searchLower) ||
        emp.prenom.toLowerCase().includes(searchLower) ||
        emp.email_personnel.toLowerCase().includes(searchLower) ||
        emp.email_professionnel?.toLowerCase().includes(searchLower) ||
        emp.matricule?.toLowerCase().includes(searchLower)
      );
    }
    
    if (filters.serviceId) {
      filteredEmployees = filteredEmployees.filter(emp => 
        emp.poste?.service_id === filters.serviceId
      );
    }
    
    if (filters.posteId) {
      filteredEmployees = filteredEmployees.filter(emp => 
        emp.poste_id === filters.posteId
      );
    }
    
    if (filters.statut_emploi) {
      filteredEmployees = filteredEmployees.filter(emp => 
        emp.statut_emploi === filters.statut_emploi
      );
    }
    
    return filteredEmployees;
  });
};

export const useContractsByEmployee = (employeeId: number) => {
  return useAppSelector(state => 
    state.contracts.contracts.filter(contract => contract.employe_id === employeeId)
  );
};

export const useDocumentsByEmployee = (employeeId: number) => {
  return useAppSelector(state => 
    state.documents.documents.filter(doc => doc.employe_id === employeeId)
  );
};

export const usePostsByService = (serviceId: number) => {
  return useAppSelector(state => 
    state.organization.postes.filter(poste => poste.service_id === serviceId)
  );
};

export const useActiveGroups = () => {
  return useAppSelector(state => 
    state.rbac.groups.filter(group => group.is_active)
  );
};

export const useActiveUsers = () => {
  return useAppSelector(state => 
    state.rbac.users.filter(user => user.is_active)
  );
};

export const useAuditLogsByUser = (userId: number) => {
  return useAppSelector(state => 
    state.audit.logs.filter(log => log.user_id === userId)
  );
};

export const useEmployeeStatistics = () => {
  return useAppSelector(state => {
    const { employees } = state.employees;
    
    const total = employees.length;
    const active = employees.filter(emp => emp.statut_emploi === 'ACTIVE').length;
    const inactive = employees.filter(emp => emp.statut_emploi !== 'ACTIVE').length;
    
    const by_service = state.organization.services.map(service => ({
      service: service.titre,
      count: employees.filter(emp => emp.poste?.service_id === service.id).length
    }));
    
    const by_status = [
      { status: 'ACTIVE', count: employees.filter(emp => emp.statut_emploi === 'ACTIVE').length },
      { status: 'INACTIVE', count: employees.filter(emp => emp.statut_emploi === 'INACTIVE').length },
      { status: 'TERMINATED', count: employees.filter(emp => emp.statut_emploi === 'TERMINATED').length },
      { status: 'SUSPENDED', count: employees.filter(emp => emp.statut_emploi === 'SUSPENDED').length },
    ];
    
    return {
      total,
      active,
      inactive,
      by_service,
      by_status
    };
  });
};

export const useContractStatistics = () => {
  return useAppSelector(state => {
    const { contracts } = state.contracts;
    
    const total = contracts.length;
    
    const by_type = [
      { type: 'PERMANENT', count: contracts.filter(c => c.type_contrat === 'PERMANENT').length },
      { type: 'TEMPORARY', count: contracts.filter(c => c.type_contrat === 'TEMPORARY').length },
      { type: 'INTERNSHIP', count: contracts.filter(c => c.type_contrat === 'INTERNSHIP').length },
      { type: 'CONSULTANT', count: contracts.filter(c => c.type_contrat === 'CONSULTANT').length },
    ];
    
    // Calculate expiring contracts (temporary contracts ending in next 30 days)
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    
    const expiring_soon = contracts.filter(contract => {
      if (contract.type_contrat === 'TEMPORARY' && contract.date_fin) {
        const endDate = new Date(contract.date_fin);
        return endDate >= now && endDate <= thirtyDaysFromNow;
      }
      return false;
    }).length;
    
    return {
      total,
      by_type,
      expiring_soon
    };
  });
};

export const useDocumentStatistics = () => {
  return useAppSelector(state => {
    const { documents, expiringDocuments } = state.documents;
    
    const total = documents.length;
    const expiring_soon = expiringDocuments.length;
    
    const by_type = [
      { type: 'CONTRACT', count: documents.filter(d => d.document_type === 'CONTRACT').length },
      { type: 'ID', count: documents.filter(d => d.document_type === 'ID').length },
      { type: 'RESUME', count: documents.filter(d => d.document_type === 'RESUME').length },
      { type: 'CERTIFICATE', count: documents.filter(d => d.document_type === 'CERTIFICATE').length },
      { type: 'OTHER', count: documents.filter(d => d.document_type === 'OTHER').length },
    ];
    
    return {
      total,
      expiring_soon,
      by_type
    };
  });
};

export const useUserStatistics = () => {
  return useAppSelector(state => {
    const { users, groups } = state.rbac;
    
    const total = users.length;
    const active = users.filter(user => user.is_active).length;
    
    const by_group = groups.map(group => ({
      group: group.name,
      count: users.filter(user => 
        user.groups?.some(userGroup => userGroup.id === group.id)
      ).length
    }));
    
    return {
      total,
      active,
      by_group
    };
  });
};