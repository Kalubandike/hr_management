import React, { useState } from 'react';
import { TabView, TabPanel } from 'primereact/tabview';
import GroupsPage from './GroupsPage';
import UserGroupsPage from './UserGroupsPage';

const GroupsManagementPage: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div className="p-4 space-y-4">
      {/* TabView */}
      <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)} scrollable>
        <TabPanel header="Groupes RBAC" leftIcon="pi pi-users mr-2">
          <GroupsPage />
        </TabPanel>
        
        <TabPanel header="Assignations Utilisateur-Groupe" leftIcon="pi pi-user-plus mr-2">
          <UserGroupsPage />
        </TabPanel>
      </TabView>
    </div>
  );
};

export default GroupsManagementPage;