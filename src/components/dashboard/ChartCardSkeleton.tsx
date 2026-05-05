
import React from "react";

export default function ChartCardSkeleton() {
  return (
    <div className="flex flex-wrap gap-4 mb-6">
      <div className="flex flex-col gap-2 w-64">
        <div className="h-4 bg-gray-200 rounded w-1/3 mb-1"></div>
        <div className="h-10 bg-gray-200 rounded"></div>
      </div>
      <div className="flex flex-col gap-2 w-64">
        <div className="h-4 bg-gray-200 rounded w-1/3 mb-1"></div>
        <div className="h-10 bg-gray-200 rounded"></div>
      </div>
      <div className="flex flex-col gap-2 w-64">
        <div className="h-4 bg-gray-200 rounded w-1/3 mb-1"></div>
        <div className="h-10 bg-gray-200 rounded"></div>
      </div>
      <div className="flex flex-col gap-2 w-64">
        <div className="h-4 bg-gray-200 rounded w-1/3 mb-1"></div>
        <div className="h-10 bg-gray-200 rounded"></div>
      </div>
    </div>
  );
}
