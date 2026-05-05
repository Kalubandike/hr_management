import SidebarItemsMob from "@/layouts/SidebarItemsMob";
import { useTranslation } from "react-i18next";
import { Outlet } from "react-router";
import { useSidebar } from "@/contexts/SidebarContext";
import SidebarItems from "@/layouts/SidebarItems";

export default function HRLayout() {
  const { t } = useTranslation();
  const { collapsed } = useSidebar();

  //menu
  const menu = {
    title: t('hr.human_resources'),
    iconName: 'BsPeople',
    items: [
      {
          label: t('hr.dashboard'),
          path: '/hr/dashboard/',
          iconName: 'BsSpeedometer2',
        },
        {
          label: t('hr.employees_list'),
          path: '/hr/employees/',
          iconName: 'BsPeople',
        },
        {
          label: t('hr.organigramme', 'Organigramme'),
          path: '/hr/organigramme/',
          iconName: 'BsDiagram3',
        },
        {
          label: t('hr.contracts_list'),
          path: '/hr/contracts/',
          iconName: 'BsFileEarmarkText',
        },
        {
          label: t('hr.documents_management'),
          path: '/hr/documents/',
          iconName: 'BsFolder',
        },
        {
          label: t('hr.reports'),
          path: '/hr/reports/',
          iconName: 'BsBarChart',
        },
    ],
  };

  return (
    <div className="flex overflow-hidden h-full">
      {/* Conditionally render sidebar based on collapsed state */}
      {collapsed && <SidebarItems menu={menu} />}
      <div className="relative flex flex-col flex-1 overflow-hidden">
        {/* Mobile sidebar */}
        <SidebarItemsMob menu={menu} />
        {/* Content */}
        <main className="overflow-y-auto overflow-x-hidden h-[calc(100vh-9rem)] lg:h-screen">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
