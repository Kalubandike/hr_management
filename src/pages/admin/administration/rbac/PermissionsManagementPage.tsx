import React, { useState } from 'react';
import { TabView, TabPanel } from 'primereact/tabview';
import PermissionsPage from './PermissionsPage';
import GroupPermissionsPage from './GroupPermissionsPage';

const PermissionsManagementPage: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div className="p-4 space-y-4">

      {/* TabView */}
      <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)} scrollable>
        <TabPanel header="Permissions Individuelles" leftIcon="pi pi-key mr-2">
          <PermissionsPage/>
        </TabPanel>
        
        <TabPanel header="Matrice Permissions-Groupes" leftIcon="pi pi-table mr-2">
          <GroupPermissionsPage/>
        </TabPanel>
      </TabView>
    </div>
  );
};

export default PermissionsManagementPage;