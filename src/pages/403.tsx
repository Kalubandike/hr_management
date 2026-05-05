import { Suspense } from "react";
import { Button } from "primereact/button";
import LoadingIndicator from "@/common/Loading";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";

function ForbiddenContent() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <div className="flex h-screen">
      <div className="w-full md:w-[100%] h-screen flex flex-col justify-center items-center px-8">
        <div className="text-center max-w-md">
          <h1 className="text-9xl font-bold text-destructive/60">403</h1>
          <h2 className="text-3xl font-semibold text-foreground mt-4 mb-2">
            {t("forbidden-title", "Accès refusé")}
          </h2>
          <p className="text-muted-foreground mb-8">
            {t(
              "forbidden-description",
              "Vous n'avez pas les permissions nécessaires pour accéder à cette page."
            )}
          </p>

          <div className="flex gap-4 justify-center">
            <Button
              label={t("go-home", "Accueil")}
              icon="pi pi-home"
              onClick={() => navigate("/")}
              className="p-button-primary"
            />
            <Button
              label={t("go-back", "Retour")}
              icon="pi pi-arrow-left"
              onClick={() => navigate(-1)}
              className="p-button-outlined"
            />
          </div>

          <p className="text-xs text-muted-foreground/80 mt-8">
            {t(
              "forbidden-contact-admin",
              "Si vous pensez que c'est une erreur, contactez votre administrateur."
            )}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function Forbidden() {
  return (
    <Suspense fallback={<LoadingIndicator />}>
      <ForbiddenContent />
    </Suspense>
  );
}
