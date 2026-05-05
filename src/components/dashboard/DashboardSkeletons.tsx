"use client"

import React from "react"

export default function DashboardSkeletons() {
  return (
    <>
      <div className="animate-pulse space-y-4">
      {/* Filters Skeleton */}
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

      {/* Chart Skeletons */}
      {[1, 2].map((key) => (
        <div key={key} className="bg-background rounded-lg p-6 shadow-md mb-6">
          <div className="h-6 bg-gray-200 rounded w-64 mb-6"></div>
          <div className="flex items-end h-80 gap-1 px-4 pb-4 border-b">
            {Array.from({ length: 24 }).map((_, i) => (
              <div
                key={i}
                className="flex-1 bg-gray-100 transition-all duration-300"
                style={{ height: `${Math.random() * 70 + 30}%` }}
              ></div>
            ))}
          </div>
          <div className="flex gap-1 mt-4 px-4">
            {Array.from({ length: 24 }).map((_, i) => (
              <div key={i} className="flex-1 h-2 bg-gray-100"></div>
            ))}
          </div>
          <div className="mt-6 flex gap-4">
            {[1, 2, 3].map((item) => (
              <div key={item} className="flex items-center gap-2">
                <div className="w-4 h-4 bg-gray-200 rounded"></div>
                <div className="h-3 bg-gray-200 rounded w-16"></div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
    </>
  );
}
