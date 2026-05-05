import React from "react";
import { Skeleton } from "primereact/skeleton";

interface ListSkeletonsProps {
  itemCount?: number;
  showDetailBox?: boolean;
}

/**
 * List Skeleton Component
 * Creates placeholder loading skeletons that match the structure of the site list
 */
const ListSkeletons: React.FC<ListSkeletonsProps> = ({
  itemCount = 6,
  showDetailBox = true,
}) => {
  return (
    <div className="p-0 pt-2">
      {Array(itemCount)
        .fill(0)
        .map((_, index) => (
          <div key={index} className="py-1 border-t border-gray-200">
            <div className="flex items-center">
              <div className="flex-1">
                {/* Site title skeleton */}
                <Skeleton
                  width="95%"
                  height="1.5rem"
                  className="mb-1"
                  borderRadius="4px"
                />

                {showDetailBox && (
                  <div className="rounded bg-gray-100 p-1 border border-dashed border-gray-300">
                    <div className="flex items-center justify-between">
                      {/* Type indicator skeleton */}
                      <Skeleton
                        width="30%"
                        height="1rem"
                        className="mb-1"
                        borderRadius="4px"
                      />

                      {/* Button skeleton */}
                      <Skeleton
                        width="2rem"
                        height="1.5rem"
                        className="mb-1"
                        borderRadius="4px"
                      />
                    </div>

                    {/* Nearby site info skeleton */}
                    <Skeleton
                      width="60%"
                      height="1rem"
                      className="mb-0.5"
                      borderRadius="4px"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
    </div>
  );
};

export default ListSkeletons;
