import * as Icons from "react-bootstrap-icons";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { useAuth } from "@/contexts/AuthContext";

export default function HomePage() {
  const { t } = useTranslation();
  const { loading } = useAuth();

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

  return (
    <div className="h-screen ">
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 p-6 lg:p-16">
        {loading ? (
          <>
            {Array(8)
              .fill(0)
              .map((_, index) => (
                <div
                  key={index}
                  className="bg-card rounded-lg shadow-sm flex justify-center items-center px-4 py-6 animate-pulse"
                >
                  <div className="text-center items-center">
                    <div className="text-center flex justify-center items-center">
                      {/* Icon placeholder */}
                      <div className="w-[52px] h-[52px] rounded-full bg-gray-200"></div>
                    </div>
                    {/* Text placeholder */}
                    <div className="mt-3 h-5 bg-gray-200 rounded w-24 mx-auto"></div>
                  </div>
                </div>
              ))}
          </>
        ) : (
          menu_access?.map((mod, index) => {
            const IconComponent = Icons[mod.icon as keyof typeof Icons];
            return (
              <Link
                key={index}
                to={mod.routes[0].path}
                className="bg-card rounded-lg shadow-sm border border-border hover:shadow-md flex justify-center items-center px-4 py-6 text-decoration-none"
              >
                <div className="text-center items-center">
                  <div className="text-center flex justify-center items-center text-primary">
                    {IconComponent && <IconComponent size={52} />}
                  </div>
                  <h6 className="mt-3 text-card-foreground font-semibold">
                    {t(String(mod.module))}
                  </h6>
                </div>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}
