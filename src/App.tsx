import LoadingIndicator from "@/common/Loading";
import { setUserAction } from "@/store/actions/userActions";
import { useLayoutEffect, startTransition, useState } from "react";
import { useDispatch } from "react-redux";
import { API_ROUTE } from "@/helpers/config";
import { addLocale } from "primereact/api";
import { createBrowserRouter, RouterProvider } from "react-router";
import { routes } from "./routes/routesProvider";
import { AuthService } from "@/services/authService";
import SessionWarning from "@/components/auth/SessionWarning";
import ErrorBoundary from "@/components/ErrorBoundary";
import ServerError from "@/pages/500";

// Attach the 500 page as errorElement for every top-level route so routing
// errors (loader crashes, render errors) render a branded page instead of the
// default react-router fallback.
const routesWithErrorElement = routes.map((route) => ({
  ...route,
  errorElement: route.errorElement ?? <ServerError />,
}));

const router = createBrowserRouter(routesWithErrorElement);

addLocale("fr", {
  firstDayOfWeek: 1,
  dayNames: [
    "dimanche",
    "lundi",
    "mardi",
    "mercredi",
    "jeudi",
    "vendredi",
    "samedi",
  ],
  dayNamesShort: ["dim", "lun", "mar", "mer", "jeu", "ven", "sam"],
  dayNamesMin: ["D", "L", "M", "M", "J", "V", "S"],
  monthNames: [
    "janvier",
    "février",
    "mars",
    "avril",
    "mai",
    "juin",
    "juillet",
    "août",
    "septembre",
    "octobre",
    "novembre",
    "décembre",
  ],
  monthNamesShort: [
    "janv",
    "févr",
    "mars",
    "avr",
    "mai",
    "juin",
    "juil",
    "août",
    "sept",
    "oct",
    "nov",
    "déc",
  ],
  today: "Aujourd'hui",
  clear: "Effacer",
});

function App() {
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();

  useLayoutEffect(() => {
    const initializeAuth = async () => {
      try {
        // Check if user is authenticated using AuthService
        const isAuthenticated = AuthService.isAuthenticated();
        
        if (isAuthenticated) {
          // Get user from token
          const user = AuthService.getCurrentUser();
          
          if (user) {
            const connected = {
              ...user,
              photo: (user as any)?.photo
                ? (user as any).photo.startsWith(API_ROUTE)
                  ? (user as any).photo
                  : `${API_ROUTE}${(user as any).photo}`
                : null,
            };

            startTransition(() => {
              dispatch(setUserAction(connected));
              setLoading(false);
            });
          } else {
            setLoading(false);
          }
        } else {
          console.log("No authenticated user found");
          setLoading(false);
        }
      } catch (error) {
        console.error("Authentication initialization failed:", error);
        // Clear invalid auth data
        AuthService.logout();
        setLoading(false);
      }
    };

    initializeAuth();
  }, [dispatch]);

  const isLoading = loading;

  if (isLoading) return <LoadingIndicator />;

  return (
    <ErrorBoundary>
      <RouterProvider router={router} />
      <SessionWarning />
    </ErrorBoundary>
  );
}

export default App;
