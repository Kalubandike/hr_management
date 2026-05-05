import { Suspense } from "react";
import { Button } from "primereact/button";
import LoadingIndicator from "@/common/Loading";
import { useNavigate, useRouteError, isRouteErrorResponse } from "react-router";
import { useTranslation } from "react-i18next";

function ServerErrorContent() {
  const navigate = useNavigate();
  const error = useRouteError();
  const { t } = useTranslation();

  const status =
    isRouteErrorResponse(error) && typeof error.status === "number"
      ? error.status
      : 500;

  const details =
    isRouteErrorResponse(error) && typeof error.statusText === "string"
      ? error.statusText
      : error instanceof Error
      ? error.message
      : undefined;

  return (
    <div className="flex h-screen">
      <div className="w-full md:w-[100%] h-screen flex flex-col justify-center items-center px-8">
        <div className="text-center max-w-md">
          <h1 className="text-9xl font-bold text-destructive/60">{status}</h1>
          <h2 className="text-3xl font-semibold text-foreground mt-4 mb-2">
            {t("server-error-title", "Une erreur est survenue")}
          </h2>
          <p className="text-muted-foreground mb-4">
            {t(
              "server-error-description",
              "Nous n'avons pas pu charger cette page. L'incident a été signalé."
            )}
          </p>

          {details && (
            <pre className="text-xs text-destructive/80 bg-muted/50 border border-border rounded p-3 mb-6 text-left whitespace-pre-wrap break-words max-h-40 overflow-auto">
              {details}
            </pre>
          )}

          <div className="flex gap-4 justify-center">
            <Button
              label={t("reload", "Recharger")}
              icon="pi pi-refresh"
              onClick={() => window.location.reload()}
              className="p-button-primary"
            />
            <Button
              label={t("go-home", "Accueil")}
              icon="pi pi-home"
              onClick={() => navigate("/")}
              className="p-button-outlined"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ServerError() {
  return (
    <Suspense fallback={<LoadingIndicator />}>
      <ServerErrorContent />
    </Suspense>
  );
}
