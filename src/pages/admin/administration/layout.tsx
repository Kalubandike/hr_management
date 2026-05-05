import { useTranslation } from "react-i18next";
import { Outlet } from "react-router";
import SidebarItems from "@/layouts/SidebarItems";
import SidebarItemsMob from "@/layouts/SidebarItemsMob";

export default function AdministrationLayout() {
  const { t } = useTranslation();

  //menu
  const menu = {
    title: t("navigation.administration"),
    iconName: "BsGear",
    items: [
      {
        label: t("hr.services"),
        path: "/administration/services/",
        iconName: "BsBuilding",
      },
      {
        label: t("hr.positions"),
        path: "/administration/positions/",
        iconName: "BsBriefcase",
      },
      {
        label: t("hr.users"),
        path: "/administration/users/",
        iconName: "BsPeople",
      },
      {
        label: t("navigation.group_management"),
        path: "/administration/rbac/groups-management/",
        iconName: "BsShield",
      },
      {
        label: t("navigation.permission_management"),
        path: "/administration/rbac/permissions-management/",
        iconName: "BsKey",
      },
      {
        label: t("navigation.audit_logs"),
        path: "/administration/audit/",
        iconName: "BsClipboardData",
      },
      {
        label: t("navigation.audit_export"),
        path: "/administration/audit/export/",
        iconName: "BsDownload",
      },
    ],
  };

  return (
    <div className="flex overflow-hidden h-full">
      {/* Conditionally render sidebar based on collapsed state */}
      <SidebarItems menu={menu} />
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
