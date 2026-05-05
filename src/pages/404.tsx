import { Suspense } from "react";
import { Button } from "primereact/button";
import LoadingIndicator from "@/common/Loading";
import { Link, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";

function NotFoundContent() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <div className="flex h-screen">
      {/* Left side - 404 Content */}
      <div className="w-full md:w-[100%] h-screen flex flex-col justify-center items-center px-8">
        <div className="text-center max-w-md">
          <h1 className="text-9xl font-bold text-primary/50">404</h1>
          <h2 className="text-3xl font-semibold text-foreground mt-4 mb-2">
            {t("page-not-found") || "Page Not Found"}
          </h2>
          <p className="text-muted-foreground mb-8">
            {t("page-not-found-description") ||
              "The page you are looking for doesn't exist or has been moved."}
          </p>

          <div className="flex gap-4 justify-center">
            <Button
              label={t("go-home") || "Go Home"}
              icon="pi pi-home"
              onClick={() => navigate("/")}
              className="p-button-primary"
            />
            <Button
              label={t("go-back") || "Go Back"}
              icon="pi pi-arrow-left"
              onClick={() => navigate(-1)}
              className="p-button-outlined"
            />
          </div>
        </div>
      </div>

      {/* Right side - Banner */}
      {/* <div
        className="relative md:w-[50%] h-screen bg-cover bg-center hidden md:flex justify-center items-center bg-amber-100/50"
        style={{ backgroundImage: 'url("/images/imageFond.jpg")' }}
      >
        <div className="absolute inset-0 bg-green-900/70"></div>

        <div className="relative z-10 p-10">
          <img
            src="/images/ECOSYSTEME2.png"
            alt="Bannière"
            width="100%"
            height="100%"
            className="mx-auto"
          />
        </div>
      </div> */}
    </div>
  );
}

export default function NotFound() {
  return (
    <Suspense fallback={<LoadingIndicator />}>
      <NotFoundContent />
    </Suspense>
  );
}
