import SidebarItemsMob from "@/layouts/SidebarItemsMob";
import { useTranslation } from "react-i18next";
import { Outlet } from "react-router";
import { useSidebar } from "@/contexts/SidebarContext";
import SidebarItems from "@/layouts/SidebarItems";

export default function CongeLayout() {
  const { t } = useTranslation();
  const { collapsed } = useSidebar();

  //menu
  const menu = {
    title: t("hr.leave_management"),
    iconName: "BsCalendar3",
    items: [
      {
        label: t("conge.all_requests"),
        path: "/conges/demandes/",
        iconName: "BsListCheck",
      },
      {
        label: t("conge.balances"),
        path: "/conges/soldes/",
        iconName: "BsWallet2",
      },
      {
        label: t("conge.types.title"),
        path: "/conges/types/",
        iconName: "BsTags",
      },
      {
        label: t("conge.jours_feries.title"),
        path: "/conges/jours-feries/",
        iconName: "BsCalendarEvent",
      },
      {
        label: t("conge.calendar"),
        path: "/conges/calendrier/",
        iconName: "BsCalendar2Week",
      },
      {
        label: t("conge.statistics"),
        path: "/conges/statistiques/",
        iconName: "BsGraphUp",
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
