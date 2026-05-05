import { ProgressSpinner } from "primereact/progressspinner";
import React, { useEffect, useState } from "react";
import Spreadsheet from "react-spreadsheet";
import * as XLSX from "xlsx";

interface ExcelPreviewProps {
  fileUrl: string;
}

const ExcelPreview: React.FC<ExcelPreviewProps> = ({ fileUrl }) => {
  const [sheets, setSheets] = useState<{ name: string; data: any[][] }[]>([]);
  const [activeSheet, setActiveSheet] = useState(0);

  useEffect(() => {
    const fetchExcel = async () => {
      try {
        const response = await fetch(fileUrl);
        const arrayBuffer = await response.arrayBuffer();
        const workbook = XLSX.read(arrayBuffer, { type: "array" });

        const parsedSheets = workbook.SheetNames.map((sheetName) => {
          const sheet = workbook.Sheets[sheetName];
          const jsonData: any[][] = XLSX.utils.sheet_to_json(sheet, {
            header: 1,
          });

          const formattedData = jsonData.map(
            (row) => row.map((cell) => ({ value: cell }))
            // row.map((cell) => ({ value: cell, readOnly: true })) // 🔒 make non-editable
          );

          return { name: sheetName, data: formattedData };
        });

        setSheets(parsedSheets);
      } catch (error) {
        console.error("Error loading Excel file:", error);
      }
    };

    fetchExcel();
  }, [fileUrl]);

  return (
    <div className="w-full h-full flex flex-col">
      {/* Sheet selector */}
      <div className="flex gap-2 mb-2 overflow-x-auto no-scrollbar">
        {sheets.map((sheet, index) => (
          <button
            key={index}
            onClick={() => setActiveSheet(index)}
            className={`px-3 py-1 cursor-pointer rounded text-nowrap ${
              activeSheet === index ? "bg-green-600 text-white" : "bg-gray-200"
            }`}
          >
            {sheet.name}
          </button>
        ))}
      </div>

      {/* Spreadsheet preview with scroll and fixed size */}
      <div className="rounded-lg overflow-auto max-h-[calc(100vh_-_14.5rem)] max-w-full">
        {sheets.length > 0 ? (
          <Spreadsheet data={sheets[activeSheet].data} />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-background bg-opacity-75 z-10">
            <ProgressSpinner />
            <p className="mt-4">Chargement...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExcelPreview;
