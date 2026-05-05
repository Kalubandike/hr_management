

import { RefObject, useEffect, useState } from "react";
import MapboxDirections from "@mapbox/mapbox-gl-directions/dist/mapbox-gl-directions";
import "@mapbox/mapbox-gl-directions/dist/mapbox-gl-directions.css";
import { BsSignTurnRight, BsSignTurnRightFill } from "react-icons/bs";
import { MapRef } from "react-map-gl/mapbox";

interface DirectionsProps {
  mapRef: RefObject<MapRef | null>;
  TOKEN: string;
  top?: string;
}

export default function Directions({
  mapRef,
  TOKEN,
  top = "250px",
}: DirectionsProps) {
  const [directionsEnabled, setDirectionsEnabled] = useState(false);
  const [directionsControl, setDirectionsControl] = useState(null);

  useEffect(() => {
    if (mapRef?.current) {
      const map = mapRef?.current?.getMap();

      if (directionsEnabled) {
        const directions = new MapboxDirections({
          accessToken: TOKEN,
          unit: "metric",
          profile: "mapbox/walking",
          language: "fr",
        });

        map.addControl(directions, "right");
        setDirectionsControl(directions);
      } else if (directionsControl) {
        map.removeControl(directionsControl);
        setDirectionsControl(null);
      }
    }
  }, [directionsEnabled, mapRef, TOKEN]);

  return (
    <div className="absolute right-2" style={{ top: top }}>
      <div
        onClick={() => setDirectionsEnabled(!directionsEnabled)}
        className={`
          p-2 rounded border cursor-pointer border-gray-100 shadow transition-all
          ${
            directionsEnabled
              ? "bg-background hover:bg-blue-200 text-blue-600"
              : "bg-background hover:bg-gray-50 text-foreground"
          }
        `}
        aria-label={directionsEnabled ? "Hide directions" : "Show directions"}
      >
        {directionsEnabled ? (
          <BsSignTurnRightFill className="text-lg" />
        ) : (
          <BsSignTurnRight className="text-lg" />
        )}
      </div>
    </div>
  );
}
