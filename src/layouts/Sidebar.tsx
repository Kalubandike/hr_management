import { Tooltip } from "primereact/tooltip";
import { Link, useLocation } from "react-router";
import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import { useLogout } from "@/helpers/useLogout";
import { Skeleton } from "primereact/skeleton";
import * as Icons from "react-bootstrap-icons";
import LoadingIndicator from "@/common/Loading";
import i18n from "i18next";
import { useSidebar } from "@/contexts/SidebarContext";
import { useAuth } from "@/contexts/AuthContext";
import { societe } from "@/helpers/config";

const Sidebar = () => {
  const pathname = useLocation().pathname;
  const { t } = useTranslation();
  const [expandedMenu, setExpandedMenu] = useState<string | null>(null);

  const { collapsed } = useSidebar();
  const {
    isSuperAdmin,
    loading: accessLoading,
  } = useAuth();

  const menu_access = [
  {
    module: "Human Resources",
    icon: "People",
    path: "/hr/",
    routes: [
      {
        path: "/hr/employees/",
        route: "Employees"
      },
      {
        path: "/hr/contracts/",
        route: "Contracts"
      },
      {
        path: "/hr/documents/",
        route: "Documents"
      }
    ]
  },
  {
    module: "Paie",
    icon: "CurrencyDollar",
    path: "/paie/",
    routes: [
      { path: "/paie/dashboard/", route: "Dashboard" },
      { path: "/paie/periodes/", route: "Périodes de paie" },
      { path: "/paie/entrees/", route: "Entrées de paie" },
      { path: "/paie/retenues/", route: "Retenues employés" },
      { path: "/paie/alertes/", route: "Alertes" },
      { path: "/paie/exports/", route: "Exports" },
      { path: "/paie/statistiques/", route: "Statistiques" }
    ]
  },
  {
    module: "Conge",
    icon: "Calendar3",
    path: "/conges/",
    routes: [
      { path: "/conges/demandes/", route: "Toutes les Demandes" },
      { path: "/conges/soldes/", route: "Soldes" },
      { path: "/conges/types/", route: "Types de Congés" },
      { path: "/conges/jours-feries/", route: "Alerts" },
      { path: "/conges/calendrier/", route: "Calendrier" },
      { path: "/conges/statistiques/", route: "Statistiques" }
    ]
  },
]

  const { logout, loading } = useLogout();

  useEffect(() => {
    const locale = localStorage.getItem("locale") || "fr";
    document.cookie = `NEXT_LOCALE=${locale}; path=/`;
    i18n.changeLanguage(locale);
  }, []);

  const toggleSubmenu = (moduleDescr: string) => {
    if (!collapsed) {
      setExpandedMenu(expandedMenu === moduleDescr ? null : moduleDescr);
    }
  };

  const renderMenuItem = (subnav: any, index: number) => {
    const isActive = pathname.startsWith(subnav.path);
    const isExpanded = expandedMenu === subnav.module;
    const IconComponent = Icons[subnav.icon as keyof typeof Icons];
    const hasSubRoutes = subnav.routes && subnav.routes.length > 1;

    return (
      <div key={index}>
        {collapsed ? (
          <Link
            to={subnav.routes?.[0]?.path || subnav.path}
            className="sidebar-tip"
            data-pr-tooltip={t(String(subnav.module))}
            data-pr-position="right"
          >
            <div
              className={`flex items-center justify-center mx-1 py-3 px-3 rounded ${
                isActive
                  ? "bg-primary text-primary-foreground transition-all duration-500 ease-out"
                  : "text-foreground hover:bg-primary hover:text-primary-foreground"
              } transition-all duration-500 ease-out`}
            >
              {IconComponent && <IconComponent size={25} />}
            </div>
          </Link>
        ) : (
          <div>
            <div
              onClick={() => hasSubRoutes && toggleSubmenu(subnav.module)}
              className={`flex items-center justify-between mx-1 py-3 px-3 rounded cursor-pointer ${
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-foreground  hover:bg-primary hover:text-primary-foreground"
              } transition-all duration-500 ease-out`}
            >
              <div className="flex items-center gap-3">
                {IconComponent && <IconComponent size={22} />}
                <span className="text-sm font-medium leading-4">
                  {t(String(subnav.module))}
                </span>
              </div>
              {hasSubRoutes && (
                <Icons.ChevronRight
                  className={`transition-transform duration-300 ${
                    isExpanded ? "rotate-90" : ""
                  }`}
                  size={16}
                />
              )}
            </div>

            {/* Submenu */}
            {hasSubRoutes && isExpanded && (
              <div className="mt-1 space-y-1">
                {subnav.routes.map((route: any, routeIndex: number) => {
                  const isRouteActive = pathname === route.path;
                  return (
                    <Link key={routeIndex} to={route.path}>
                      <div
                        className={`py-3 my-1 mr-1 ml-6 pl-3 pr-3 rounded text-sm ${
                          isRouteActive
                            ? "bg-primary text-primary-foreground"
                            : "text-foreground/90 hover:bg-primary hover:text-primary-foreground"
                        } transition-all duration-300 leading-4`}
                      >
                        {t(String(route.route))}
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <aside
      className={`hidden lg:flex flex-col h-screen bg-background overflow-hidden transition-all duration-300 border-r border-border ${
        collapsed ? "w-20" : "w-62.5"
      }`}
    >
      {/* Tooltip target (shared across collapsed sidebar items) */}
      {collapsed && <Tooltip target=".sidebar-tip" position="right" />}

      {/* LOGO */}
      <div className="flex justify-center bg-muted text-primary mb-1">
        <Link className="mx-auto rounded m-2 p-1" to="/">
            {/* Company Logo/Name */}
            <>
              {societe?.logo ? (
                collapsed ? (
                  <img
                    src={societe.logo}
                    alt={societe.name}
                    className="h-8 w-8 object-contain"
                  />
                ) : (
                  <div className="flex items-center gap-2">
                    <img
                      src={societe.logo}
                      alt={societe.name}
                      className="h-8 w-8 object-contain"
                    />
                    <span className="font-bold ">{societe.name}</span>
                  </div>
                )
              ) : collapsed ? (
                <span className="text-2xl font-bold ">
                  {societe?.name?.[0]}
                </span>
              ) : (
                <span className="font-bold text-2xl">
                  {societe?.name}
                </span>
              )}
            </>
        </Link>
      </div>

      {loading && <LoadingIndicator />}

      {/* MENU ITEMS */}
      <div className="flex flex-col gap-0.5 overflow-x-hidden overflow-y-auto scrollbar-yellow">
        {accessLoading ? (
          <div className="pl-2 space-y-2">
            <Skeleton height="3rem" width="100%"></Skeleton>
            <Skeleton height="3rem" width="100%"></Skeleton>
            <Skeleton height="3rem" width="100%"></Skeleton>
            <Skeleton height="3rem" width="100%"></Skeleton>
            <Skeleton height="3rem" width="100%"></Skeleton>
          </div>
        ) : (
          menu_access?.length > 0 &&
          menu_access
            ?.filter((subnav) => subnav.module !== "Administration")
            .map((subnav, index) => renderMenuItem(subnav, index))
        )}
      </div>

      <div className="mt-auto pt-1 m-1 space-y-0.5 border-t border-border">

        {/* administration module only */}
          <div>
            {collapsed ? (
              <Link
                to={
                  isSuperAdmin
                    ? "/administration/"
                    : "/administration/services/"
                }
                className="sidebar-tip"
                data-pr-tooltip={t("administration")}
                data-pr-position="right"
              >
                <div
                  className={`flex items-center justify-center py-3 px-3 rounded ${
                    pathname.includes("/administration")
                      ? "bg-primary text-primary-foreground transition-all duration-500 ease-out"
                      : "text-foreground hover:bg-primary hover:text-primary-foreground"
                  } transition-all duration-500 ease-out`}
                >
                  <Icons.Gear size={20} />
                </div>
              </Link>
            ) : (
              <Link
                to={
                  isSuperAdmin ? "/administration/" : "/administration/services/"
                }
                className={`flex items-center justify-between py-3 px-4 rounded cursor-pointer ${
                  pathname.includes("/administration")
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground  hover:bg-primary hover:text-primary-foreground"
                } transition-all duration-500 ease-out`}
              >
                <div className="flex items-center gap-3">
                  <Icons.Gear size={20} />
                  <span className="text-sm font-medium">
                    {t("administration")}
                  </span>
                </div>
              </Link>
            )}
          </div>
        {/* Logout button */}
        <div className="space-y-2">

          {/* Logout button */}
          {collapsed ? (
            <button
              onClick={logout}
              className="sidebar-tip flex items-center justify-center py-3 px-3 rounded text-foreground hover:bg-primary hover:text-white transition-all duration-500 ease-out w-full"
              data-pr-tooltip={t("logout")}
              data-pr-position="right"
            >
              <div className="">
                <Icons.BoxArrowRight size={20} />
              </div>
            </button>
          ) : (
            <button
              onClick={logout}
              className={`w-full flex items-center justify-between py-3 px-4 rounded cursor-pointer text-foreground  hover:bg-primary hover:text-white transition-all duration-500 ease-out`}
            >
              <div className="flex items-center gap-3">
                <Icons.BoxArrowRight size={20} />
                <span className="text-sm font-medium">{t("logout")}</span>
              </div>
            </button>
          )}
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
