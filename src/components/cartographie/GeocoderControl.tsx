import * as React from "react";
import { useState } from "react";
import { useControl, Marker, ControlPosition } from "react-map-gl/mapbox";
import MapboxGeocoder, { GeocoderOptions } from "@mapbox/mapbox-gl-geocoder";

import "@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css";

type GeocoderControlProps = Omit<GeocoderOptions, "accessToken" | "mapboxgl" | "marker"> & {
  mapboxAccessToken: string;
  marker?: boolean | Omit<React.ComponentProps<typeof Marker>, "longitude" | "latitude">;
  position: ControlPosition;
  onLoading?: (e: any) => void;
  onResults?: (e: any) => void;
  onResult?: (e: any) => void;
  onError?: (e: any) => void;
};

const noop = () => {};

export default function GeocoderControl(props: GeocoderControlProps) {
  const [markerNode, setMarkerNode] = useState<React.ReactNode | null>(null);

  useControl<MapboxGeocoder>(
    () => {
      const ctrl = new MapboxGeocoder({
        ...props,
        marker: false,
        accessToken: props.mapboxAccessToken,
      });

      // Attach listeners safely
      ctrl.on("loading", typeof props.onLoading === "function" ? props.onLoading : noop);
      ctrl.on("results", typeof props.onResults === "function" ? props.onResults : noop);
      ctrl.on("error", typeof props.onError === "function" ? props.onError : noop);

      ctrl.on("result", (evt) => {
        (typeof props.onResult === "function" ? props.onResult : noop)(evt);

        const { result } = evt;
        const location =
          result &&
          (result.center || (result.geometry?.type === "Point" && result.geometry.coordinates));

        if (location && props.marker) {
          const markerProps = typeof props.marker === "object" ? props.marker : {};
          setMarkerNode(<Marker {...markerProps} longitude={location[0]} latitude={location[1]} />);
        } else {
          setMarkerNode(null);
        }
      });

      return ctrl;
    },
    { position: props.position }
  );

  return markerNode;
}

GeocoderControl.defaultProps = {
  marker: true,
  onLoading: noop,
  onResults: noop,
  onResult: noop,
  onError: noop,
};
