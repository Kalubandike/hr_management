import React from "react";
import { Link, UIMatch, useMatches } from "react-router";
import { useTranslation } from "react-i18next";
import * as Icons from "react-bootstrap-icons";
interface RouteHandle {
  label?: string;
  icon?: string;
}
interface BreadcrumbMatch extends Omit<UIMatch, "handle"> {
  handle?: RouteHandle;
}
interface BreadcrumbProps {
  variant?: "default" | "compact" | "pills";
  showHome?: boolean;
  separator?: "chevron" | "slash" | "arrow";
  className?: string;
}
const Breadcrumb: React.FC<BreadcrumbProps> = ({
  variant = "default",
  showHome = true,
  separator = "chevron",
  className = "",
}) => {
  const { t } = useTranslation();
  const matches = useMatches() as BreadcrumbMatch[];
  const breadcrumbs = matches
    .filter((match) => match.handle?.label)
    .map((match) => ({
      label: match.handle?.label || "",
      path: match.pathname,
      icon: match.handle?.icon,
    }));
  if (breadcrumbs.length <= 1) {
    return null;
  }
  const getSeparatorIcon = () => {
    switch (separator) {
      case "slash":
        return <span className="text-gray-400 mx-2">/</span>;
      case "arrow":
        return <Icons.ArrowRight size={14} className="text-gray-400 mx-1" />;
      case "chevron":
      default:
        return <Icons.ChevronRight size={14} className="text-gray-400 mx-1" />;
    }
  };

  const getVariantClasses = () => {
    switch (variant) {
      case "compact":
        return "px-1 py-1";
      case "pills":
        return "px-1 py-1";
      case "default":
      default:
        return "px-1 py-1";
    }
  };

  const getLinkClasses = () => {
    switch (variant) {
      case "pills":
        return "flex items-center gap-2 text-sm px-1 py-1.5 rounded-md foreground hover:bg-gray-100 hover:text-primary transition-all";
      case "compact":
        return "flex items-center gap-1 text-sm text-foreground hover:text-primary transition-colors";
      case "default":
      default:
        return "flex items-center gap-2 text-sm text-foreground hover:text-primary transition-colors";
    }
  };

  const getActiveClasses = () => {
    switch (variant) {
      case "pills":
        return "flex items-center gap-2 text-sm px-2.5 py-1.5 rounded-md bg-primary text-white font-semibold";
      case "compact":
        return "flex items-center gap-1 text-sm font-medium text-primary";
      case "default":
      default:
        return "flex items-center gap-2 text-sm font-semibold text-primary";
    }
  };

  return (
    <nav className={`flex items-center ${getVariantClasses()} ${className}`}>
      {showHome && (
        <>
          <Link to="/" className={getLinkClasses()}>
            <Icons.House
              size={16}
              className={variant === "pills" ? "text-muted-foreground/90" : ""}
            />
            {/* {variant === "pills" && <span>{t("home")}</span>} */}
          </Link>
          {breadcrumbs.length > 1 && getSeparatorIcon()}
        </>
      )}

      {breadcrumbs.slice(showHome ? 1 : 0).map((breadcrumb, index, array) => {
        const isLast = index === array.length - 1;
        const IconComponent = breadcrumb.icon
          ? Icons[breadcrumb.icon as keyof typeof Icons]
          : null;

        return (
          <React.Fragment key={breadcrumb.path}>
            {index > 0 && getSeparatorIcon()}

            {isLast ? (
              <span className={getActiveClasses()}>
                {IconComponent && <IconComponent size={14} />}
                {t(breadcrumb.label)}
              </span>
            ) : (
              <Link to={`${breadcrumb.path}/`} className={getLinkClasses()}>
                {IconComponent && <IconComponent size={14} />}
                {t(breadcrumb.label)}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};
export default Breadcrumb;
