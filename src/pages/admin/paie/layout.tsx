import SidebarItemsMob from "@/layouts/SidebarItemsMob";
import { useTranslation } from "react-i18next";
import { Outlet } from "react-router";
import { useSidebar } from "@/contexts/SidebarContext";
import SidebarItems from "@/layouts/SidebarItems";

export default function PaieLayout() {
  const { t } = useTranslation();
  const { collapsed } = useSidebar();

  //menu
  const menu = {
    title: t("paie.title"),
    iconName: "BsCurrencyDollar",
    items: [
      {
        label: t("paie.dashboard"),
        path: "/paie/dashboard/",
        iconName: "BsSpeedometer2",
      },
      {
        label: t("paie.periodes"),
        path: "/paie/periodes/",
        iconName: "BsCalendar3",
      },
      {
        label: t("paie.entrees"),
        path: "/paie/entrees/",
        iconName: "BsFileText",
      },
      {
        label: t("paie.retenues"),
        path: "/paie/retenues/",
        iconName: "BsWallet2",
      },
      {
        label: t("paie.alertes"),
        path: "/paie/alertes/",
        iconName: "BsBell",
      },
      {
        label: t("paie.exports"),
        path: "/paie/exports/",
        iconName: "BsDownload",
      },
      {
        label: t("paie.statistiques"),
        path: "/paie/statistiques/",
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
