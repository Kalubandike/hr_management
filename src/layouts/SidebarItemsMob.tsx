import { Link, useLocation } from "react-router";
import { IconType } from "react-icons";
import * as AllIcons from "react-icons/bs";

// Create icon map
const iconMap: { [key: string]: IconType } = {};
Object.entries(AllIcons).forEach(([name, component]) => {
  iconMap[name] = component as IconType;
});

interface TabItem {
  label: string;
  path: string;
  iconName: string;
}

interface TabsProps {
  menu: {
    items: TabItem[];
  };
  mob?: boolean;
}

export default function SidebarItemsMob({ menu, mob = true }: TabsProps) {
  const pathname = useLocation().pathname;

  return (
    <div
      className={`${mob
          ? "flex lg:hidden border-t border-border shadow w-full"
          : "flex border-t border-border shadow w-full"
        }`}
    >
      <nav className="flex justify-around p-1 gap-1 overflow-x-auto">
        {menu.items.map((item, index) => {
          const IconComponent = iconMap[item.iconName];
          const isActive = pathname === item.path;

          return (
            <Link
              key={index}
              className={`cursor-pointer flex items-center flex-nowrap py-2 px-2.5 rounded hover:bg-primary ${isActive
                  ? "bg-primary text-white border-b-3 border-primary"
                  : "text-foreground hover:text-white"
                }`}
              to={item.path}
            >
              <div className="text-nowrap">{item.label}</div>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
