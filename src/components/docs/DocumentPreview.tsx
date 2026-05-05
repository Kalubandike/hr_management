import React, { useState, useEffect, useRef } from "react";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { ProgressSpinner } from "primereact/progressspinner";
import { renderAsync } from "docx-preview";
import ExcelPreview from "./ExcelPreview";
import { Viewer, Worker } from "@react-pdf-viewer/core";
import { defaultLayoutPlugin } from "@react-pdf-viewer/default-layout";
import "@react-pdf-viewer/core/lib/styles/index.css";
import "@react-pdf-viewer/default-layout/lib/styles/index.css";

interface DocumentPreviewProps {
  title: string;
  documentUrl: string;
  documentName?: string;
  size?: "small" | "large";
  icon?: string;
}

export default function DocumentPreview({
  title,
  documentUrl,
  documentName = "Document",
  size = "small" as const,
  icon = "pi pi-eye",
}: DocumentPreviewProps) {
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const defaultLayoutPluginInstance = defaultLayoutPlugin();

  const docxContainerRef = useRef<HTMLDivElement>(null);

  const extension = documentUrl?.split(".").pop()?.split("?")[0].toLowerCase();
  const isPdf = extension === "pdf";
  const isDoc = ["doc", "docx"].includes(extension || "");
  const isExcel = ["xls", "xlsx"].includes(extension || "");
  const isImage = ["jpg", "jpeg", "png", "gif", "bmp", "webp", "svg"].includes(
    extension || ""
  );

  useEffect(() => {
    if (!visible) return;

    setLoading(true);
    setError(null);

    if (isDoc) loadDocx();
    if (isExcel) setLoading(false)
    if (isPdf) setLoading(false);
    if (isImage) setLoading(false); // Images load via <img> tag
  }, [visible, isDoc, isExcel, isImage, isPdf]);

  // ---------------- DOCX HANDLING ----------------
  const loadDocx = async () => {
    try {
      const buffer = await fetch(documentUrl).then((res) => res.arrayBuffer());

      await renderAsync(buffer, docxContainerRef.current!);

      setLoading(false);
    } catch (err) {
      console.error(err);
      setError("Impossible de lire le document Word");
      setLoading(false);
    }
  }

  // ---------------- DOWNLOAD ----------------
  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = documentUrl;
    link.download = documentName;
    link.target = "_blank";
    link.click();
  };

  // ---------------- GET FILE icon ----------------
  const getFileIcon = () => {
    if (isPdf) return "pi pi-file-pdf text-red-500";
    if (isDoc) return "pi pi-file-word text-blue-500";
    if (isExcel) return "pi pi-file-excel text-green-500";
    if (isImage) return "pi pi-image text-purple-500";
    return "pi pi-file text-muted-foreground/90";
  };

  // ---------------- Header ----------------
  const header = (
    <div className="flex gap-5 items-center">
      <div className="flex items-center gap-2">
        <i className={`${getFileIcon()}`}></i>
        <span className="font-semibold">{documentName}</span>
      </div>
      <div className="flex gap-2">
        <Button
          label="Télécharger"
          icon="pi pi-download"
          onClick={handleDownload}
          // outlined
          size="small"
        />
        {/* <Button
          label="Fermer"
          icon="pi pi-times"
          onClick={() => setVisible(false)}
          size="small"
          outlined
          severity="secondary"
        /> */}
      </div>
    </div>
  );

  return (
    <>
      <Button
        label={title}
        icon={icon}
        onClick={() => setVisible(true)}
        outlined
        size={size}
      />

      <Dialog
        header={header}
        visible={visible}
        onHide={() => setVisible(false)}
        style={{ width: "60rem", height: "90vh" }}
        maximizable
        className="p-0!"
      >
        <div className="w-full h-full bg-gray-100 p-1 rounded relative overflow-auto">
          {loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-background bg-opacity-75 z-10">
              <ProgressSpinner />
              <p className="mt-4">Chargement...</p>
            </div>
          )}

          {error && (
            <div className="flex flex-col items-center p-6 text-center">
              <i className="pi pi-exclamation-circle text-5xl text-red-500"></i>
              <p className="mt-4">{error}</p>
              <Button
                label="Télécharger"
                icon="pi pi-download"
                onClick={handleDownload}
                className="mt-4"
              />
            </div>
          )}

          {/* ----- PDF ----- */}
          {isPdf && !error && (
            <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.4.120/build/pdf.worker.min.js">
              <Viewer
                fileUrl={documentUrl}
                plugins={[
                  // Register plugins
                  defaultLayoutPluginInstance,
                ]}
              />
            </Worker>
          )}

          {/* ----- DOCX ----- */}
          {isDoc && !error && <div ref={docxContainerRef}></div>}

          {/* ----- EXCEL ----- */}
          {isExcel && !error && <ExcelPreview fileUrl={documentUrl} />}

          {/* ----- IMAGE ----- */}
          {isImage && !error && (
            <div className="flex items-center justify-center bg-background rounded shadow p-4 min-h-[400px]">
              <img
                src={documentUrl}
                alt={documentName}
                className="max-w-full max-h-[calc(90vh-200px)] object-contain rounded"
                onLoad={() => setLoading(false)}
                onError={() => {
                  setLoading(false);
                  setError("Impossible de charger l'image");
                }}
              />
            </div>
          )}
        </div>
      </Dialog>
    </>
  );
}
