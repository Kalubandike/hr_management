import { NavLink, useLocation } from "react-router";
import { IconType } from "react-icons";
import * as AllIcons from "react-icons/bs";
import mbx_white from "@/assets/logos/mbx_white.png";
import mbx_orange from "@/assets/logos/mbx_orange.png";

// Dynamically create icon map
const iconMap: { [key: string]: IconType } = {};

Object.entries(AllIcons).forEach(([name, component]) => {
  iconMap[name] = component as IconType;
});

interface MenuItem {
  label: string;
  path: string;
  iconName: string;
}

interface TimelineItem {
  title: string;
  iconName: string;
  items: MenuItem[];
}

interface SidebarProps {
  title: string;
  iconName: string;
  timeline: TimelineItem[];
  currentIte?: string;
}

const SideItem = ({
  pathname,
  path,
  label,
  iconName,
}: {
  pathname: string;
  path: string;
  label: string;
  iconName: string;
}) => {
  const IconComponent = iconMap[iconName];

  if (!IconComponent) {
    console.error(`Icon ${iconName} not found`);
    return null;
  }

  return (
    <NavLink
      to={path}
      className={({ isActive }) =>
        `pl-4 cursor-pointer flex items-center p-2.5 mb-0.5 transition-all duration-200
     ${
       isActive
         ? "bg-primary text-primary-foreground"
         : "text-foreground/90 hover:text-primary-foreground hover:bg-primary"
     }`
      }
    >
      <div className="mr-2">
        <IconComponent size={5} />
      </div>
      <div className="leading-5">{label}</div>
    </NavLink>
  );
};

const TimelineSection = ({
  section,
  pathname,
}: {
  section: TimelineItem;
  pathname: string;
}) => {
  const SectionIcon = iconMap[section.iconName];

  if (!SectionIcon) {
    console.error(`Icon ${section.iconName} not found`);
    return null;
  }

  return (
    <div className="mb-2">
      <div className="flex items-center mb-2 ">
        <div className="mr-2">
          <SectionIcon size={18} className="text-primary" />
        </div>
        <h3 className="font-bold text-foreground leading-5">{section.title}</h3>
      </div>
      <ul className="space-y-0.5 border-l-2 border-primary ml-2">
        {section.items.map((item, index) => (
          <li key={index}>
            <SideItem
              pathname={pathname}
              path={item.path}
              label={item.label}
              iconName={item.iconName}
            />
          </li>
        ))}
      </ul>
    </div>
  );
};

export default function SidebarCatItems({
  title,
  iconName,
  timeline,
  currentIte,
}: SidebarProps) {
  const pathname = useLocation().pathname;
  const MainIcon = iconMap[iconName];

  // Find the current active item from all timeline sections
  const currentItem = timeline
    .flatMap((section) => section.items)
    .find((item) => item.path === pathname);

  return (
    <div className="h-full hidden lg:flex shadow-lg border-r border-border" style={{ width: "20%" }}>
      <div className="flex flex-col w-full h-full">
        {/* <div className="w-full space-y-2 px-4 py-2 text-primary ">
          <div className="w-full flex justify-center text-center text-foreground text-lg font-medium leading-5">
            <p className="leading-5">{title}</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex-1 flex h-[1px] bg-muted" />
            {MainIcon && <MainIcon size={16} />}
            <div className="flex-1 flex h-[1px] bg-muted" />
          </div>
        </div> */}

        <nav className="flex-1 overflow-y-auto pl-1 pr-2 mt-2 text-sm">
          {timeline.map((section, index) => (
            <TimelineSection
              key={`${section.title}-${index}`}
              section={section}
              pathname={pathname}
            />
          ))}
        </nav>
      </div>
    </div>
  );
}
