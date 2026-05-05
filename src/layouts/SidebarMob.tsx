import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { MenuItem } from "primereact/menuitem";
import { Menu } from "primereact/menu";
import { useLogout } from "@/helpers/useLogout";
import { Avatar } from "primereact/avatar";
import { Skeleton } from "primereact/skeleton";
import * as Icons from "react-bootstrap-icons";
import LoadingIndicator from "@/common/Loading";
import i18n from "i18next";
import NotificationComponent from "@/components/Notification";
import { useSidebar } from "@/contexts/SidebarContext";
import Breadcrumb from "@/components/BreadCumb";
import ThemeSwitch from "@/components/ThemeSwitch";
import LanguageSwitch from "@/components/LanguageSwitch";
import UserPreferencesDialog from "@/components/UserPreferencesDialog";
import { useAuth } from "@/contexts/AuthContext";
import { societe } from "@/helpers/config";

const SidebarMob = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [expandedMenu, setExpandedMenu] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showPreferencesDialog, setShowPreferencesDialog] = useState(false);
  const pathname = useLocation().pathname;
  const { t } = useTranslation();

  const { collapsed, toggleCollapsed } = useSidebar();

  const {
    user,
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
          route: "Employees",
        },
        {
          path: "/hr/contracts/",
          route: "Contracts",
        },
        {
          path: "/hr/documents/",
          route: "Documents",
        },
      ],
    },
  ];

  const menuRef = useRef<Menu>(null);
  const notificationRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const { logout, loading } = useLogout();

  useEffect(() => {
    const locale = localStorage.getItem("locale") || "fr";
    document.cookie = `NEXT_LOCALE=${locale}; path=/`;
    i18n.changeLanguage(locale);
  }, []);

  const toggleSubmenu = (moduleDescr: string) => {
    setExpandedMenu(expandedMenu === moduleDescr ? null : moduleDescr);
  };

  const items: MenuItem[] = [
    {
      template: () => (
        <div className="px-3 py-2 border-b border-border">
          <div className="flex items-center gap-3">
            <Avatar
              image={user?.photo}
              shape="circle"
              size="large"
              label={user?.nom?.charAt(0)}
            />
            <div>
              <div className="font-semibold">
                {user?.nom} {user?.prenom}
              </div>
              <div className="text-sm text-muted-foreground">
                {user?.email}
              </div>
              <div className="text-xs text-muted-foreground/90">{user?.email}</div>
            </div>
          </div>
        </div>
      ),
    },
    {
      template: () => (
        <div className="flex justify-end px-3 pt-2 pb-1.5">
          <LanguageSwitch />
        </div>
      ),
    },
    {
      separator: true,
    },
    {
      label: t("ui.preferences"),
      icon: "pi pi-cog",
      command: () => {
        setShowPreferencesDialog(true);
      },
    },
    {
      label: t("modifier-profil"),
      icon: "pi pi-user-edit",
      command: () => {
        navigate("/profil/");
      },
    },
    {
      label: t("deconnexion"),
      icon: "pi pi-sign-out",
      command: logout,
    },
  ];

  const toggleMenu = (event: React.MouseEvent) => {
    menuRef.current?.toggle(event);
  };

  const renderMobileMenuItem = (subnav: any, index: number) => {
    const isActive = pathname.includes(subnav.path);
    const isExpanded = expandedMenu === subnav.module;
    const IconComponent = Icons[subnav.icon as keyof typeof Icons];
    const hasSubRoutes = subnav.routes && subnav.routes.length > 1;

    return (
      <div key={index} className="pr-2">
        <div
          onClick={() =>
            hasSubRoutes
              ? toggleSubmenu(subnav.module)
              : navigate(subnav.routes[0].path)
          }
          className={`flex items-center justify-between py-3 px-3 rounded-r-full cursor-pointer ${isActive
            ? "bg-primary text-primary-foreground"
            : "text-foreground hover:bg-primary hover:text-primary-foreground"
            } transition-all duration-500 ease-out`}
        >
          <div className="flex items-center gap-3">
            {IconComponent && <IconComponent size={22} />}
            <span className="text-sm font-medium">
              {t(String(subnav.module))}
            </span>
          </div>
          {hasSubRoutes && (
            <Icons.ChevronRight
              className={`transition-transform duration-300 ${isExpanded ? "rotate-90" : ""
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
                <Link
                  key={routeIndex}
                  to={route.path}
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <div
                    className={`py-3 pl-10 pr-4 rounded-r-full text-sm ${isRouteActive
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground hover:bg-primary hover:text-primary-foreground"
                      } transition-all duration-300`}
                  >
                    {t(String(route.route))}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {/* Desktop Top Bar - Hidden on mobile */}
      <nav className="hidden lg:flex py-0.5 px-4 items-center justify-between border-b border-border">
        {loading && <LoadingIndicator />}

        <div className="flex items-center gap-2">
          {/* Collapse/Expand Button */}
          <button
            onClick={toggleCollapsed}
            className="p-2 text-muted-foreground hover:bg-muted rounded-lg transition-colors"
          >
            {collapsed ? (
              <Icons.LayoutSidebarInsetReverse
                size={24}
              />
            ) : (
              <Icons.LayoutSidebarInset size={24} />
            )}
          </button>

          {/* Breadcrumb Navigation */}
          <Breadcrumb />
        </div>

        <div className="flex items-center gap-2">
          {/* Search Bar */}
          {/* <div className="relative">
            <Icons.Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder={t("research") || "Search..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 w-80 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div> */}

          <LanguageSwitch />

          <ThemeSwitch/>

          {/* Notification Button */}
          <div className="relative" ref={notificationRef}>
            <NotificationComponent />
          </div>

          {/* User Info */}
          <div
            onClick={toggleMenu}
            className="flex items-center gap-3 px-3 py-2 hover:bg-muted rounded-lg cursor-pointer transition-colors"
          >
            <Avatar
              image={user?.photo}
              shape="circle"
              size="normal"
              label={user?.nom?.charAt(0)}
            />
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-foreground">
                {user?.nom} {user?.prenom}
              </span>
              <span className="text-xs text-muted-foreground">
                {user?.email}
              </span>
            </div>
            <Icons.ChevronDown size={16} className="text-foreground" />
          </div>
        </div>
      </nav>

      {/* Mobile Top Navigation Bar */}
      <nav className="pt-1 flex flex-col lg:hidden shadow">
        {loading && <LoadingIndicator />}
        <div className="flex items-center justify-between px-2">
          {/* Sidebar Toggle Button */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="cursor-pointer p-1 text-muted-foreground hover:bg-muted transition-colors rounded-lg"
            >
              {isSidebarOpen ? (
                <Icons.X size={24} className="min-w-7" />
              ) : (
                <Icons.LayoutSidebarInset size={24} className="min-w-7" />
              )}
            </button>
            <Link className="p-1 rounded" to="/">
                {/* Company Logo/Name */}
                <>
                  {societe?.logo ? (
                    <img
                      src={societe.logo}
                      alt={societe.name}
                      className="h-8 w-8 object-contain"
                    />
                  ) : (
                    <span className="text-xl font-bold ">
                      {societe?.name?.[0]}
                    </span>
                  )}
                </>
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <LanguageSwitch />
            <ThemeSwitch/>

            {/* Notifications for mobile */}
            <div className="relative" ref={notificationRef}>
              <NotificationComponent />
            </div>

            {/* Admin Gear */}
            {isSuperAdmin && (
              <Link
                to={
                  isSuperAdmin ? "/administration/" : "/administration/profil/"
                }
                className="flex items-center p-2 text-muted-foreground hover:bg-primary hover:text-primary-foreground rounded-lg"
              >
                <Icons.GearFill size={24} />
              </Link>
            )}

            {/* User Avatar */}
            <div
              onClick={toggleMenu}
              className="flex items-center p-2 hover:bg-muted rounded-full cursor-pointer"
            >
              <Avatar
                image={user?.photo}
                shape="circle"
                size="normal"
                label={user?.nom?.charAt(0)}
              />
            </div>
          </div>
        </div>
        {/* Breadcrumb Navigation */}
        <div className="px-2">
          <Breadcrumb variant="compact" />
        </div>
      </nav>

      <Menu model={items} popup ref={menuRef} />

      {/* Sidebar Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Mobile Sidebar */}
      <aside
        className={`fixed flex lg:hidden flex-col top-0 bottom-0 w-64 shadow-xl transform transition-transform duration-300 ease-in-out bg-popover ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        style={{ zIndex: 99999 }}
      >
        <div className="flex justify-between items-center bg-muted text-primary mb-1">
          {/* LOGO */}
          <Link className="mx-auto rounded m-2 p-1" to="/">
              {/* Company Logo/Name */}
              <>
                {societe?.logo ? (
                  <div className="flex items-center gap-2">
                    <img
                      src={societe.logo}
                      alt={societe.name}
                      className="h-8 w-8 object-contain"
                    />
                    <span className="font-bold ">
                      {societe.name}
                    </span>
                  </div>
                ) : (
                  <span className="font-bold ">
                    {societe?.name}
                  </span>
                )}
              </>
          </Link>
          <div className="m-2">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="cursor-pointer p-1 text-primary  hover:bg-gray-400/10 transition-colors border rounded-lg"
            >
              {isSidebarOpen ? (
                <Icons.X size={24} className="min-w-7" />
              ) : (
                <Icons.LayoutSidebarInset size={24} className="min-w-7" />
              )}
            </button>
          </div>
        </div>
        <div className="h-full flex flex-col text-sm">
          {/* Navigation Items */}
          <nav className="flex-1 overflow-y-auto py-2 scrollbar-yellow">
            {/* MENU ITEMS */}
            <div className="flex flex-col gap-0.5 pr-1 overflow-x-hidden overflow-y-auto scrollbar-yellow">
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
                  ?.filter((subnav) => subnav.module !== "administration")
                  .map((subnav, index) => renderMobileMenuItem(subnav, index))
              )}
            </div>
          </nav>
        </div>
      </aside>

      {/* User Preferences Dialog */}
      <UserPreferencesDialog
        visible={showPreferencesDialog}
        onHide={() => setShowPreferencesDialog(false)}
      />
    </>
  );
};

export default SidebarMob;
