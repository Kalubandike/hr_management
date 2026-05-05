
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BsStack, BsXLg } from "react-icons/bs";
import SatelliteStreets from "@/assets/img/type-satelliteStreets.png";
import Satellite from "@/assets/img/type-satellite.png";
import Default from "@/assets/img/type-street.png";
import Dark from "@/assets/img/type-dark.png";
import Light from "@/assets/img/type-light.png";
import Outdoors from "@/assets/img/type-outdoor.png";
import TrafficDay from "@/assets/img/type-trafficday.jpg";
import TrafficNight from "@/assets/img/type-trafficnight.jpg";

interface Props {
  mapStyle: string;
  setMapStyle: (style: string) => void;
  top?: string;
}

export default function MapStyles({ mapStyle, setMapStyle, top="200px" }: Props) {
  const [stylesVisible, setStylesVisible] = useState(false);

  const styles = [
    {
      style: "mapbox://styles/mapbox/streets-v12",
      name: "Default",
      imageSrc: Default,
    },
    {
      style: "mapbox://styles/mapbox/satellite-v9",
      name: "Satellite",
      imageSrc: Satellite,
    },
    {
      style: "mapbox://styles/mapbox/satellite-streets-v12",
      name: "Satellite Streets",
      imageSrc: SatelliteStreets,
    },
    {
      style: "mapbox://styles/mapbox/light-v11",
      name: "Light",
      imageSrc: Light,
    },
    {
      style: "mapbox://styles/mapbox/dark-v11",
      name: "Dark",
      imageSrc: Dark,
    },
    {
      style: "mapbox://styles/mapbox/outdoors-v12",
      name: "Outdoors",
      imageSrc: Outdoors,
    },
    {
      style: "mapbox://styles/mapbox/navigation-day-v1",
      name: "Traffic Day",
      imageSrc: TrafficDay,
    },
    {
      style: "mapbox://styles/mapbox/navigation-night-v1",
      name: "Traffic Night",
      imageSrc: TrafficNight,
    },
  ];

  const handleStyleSelect = (style: string) => {
    setMapStyle(style);
    setStylesVisible(false);
  };

  return (
    <div className="absolute right-2" style={{ top: top }}>
      <AnimatePresence>
        {stylesVisible && (
          <motion.div
            initial={{ x: "100%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="fixed top-0 right-0 h-full bg-background shadow-lg z-50 w-80 p-4"
          >
            <div className="flex justify-between items-center mb-5 mx-2">
              <h3 className="text-base font-medium">Fonts de carte</h3>
              <button
                onClick={() => setStylesVisible(false)}
                className="text-muted-foreground/90 hover:text-foreground cursor-pointer"
              >
                <BsXLg size={20} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {styles.map((style) => (
                <motion.div
                  key={style.style}
                  onClick={() => handleStyleSelect(style.style)}
                  className={`flex flex-col cursor-pointer items-center p-2 rounded-lg transition-colors ${
                    mapStyle === style.style
                      ? "bg-gray-200"
                      : "hover:bg-gray-200"
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <div
                    className={`h-24 w-24 rounded-lg ${
                      mapStyle === style.style
                        ? "border-4 border-[#058558] shadow"
                        : "border border-gray-100 shadow-sm"
                    }`}
                  >
                    <img
                      src={style.imageSrc}
                      alt={style.name}
                      className="w-full h-full object-cover rounded-md"
                    />
                  </div>
                  <span className="mt-2 text-sm text-foreground">
                    {style.name}
                  </span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        onClick={() => setStylesVisible(true)}
        className="p-2 rounded border border-gray-100 bg-background text-foreground shadow-md hover:bg-gray-50 cursor-pointer"
        // whileHover={{ scale: 1.1 }}
        // whileTap={{ scale: 0.9 }}
        aria-label="Change map style"
      >
        <BsStack className="text-lg" />
      </motion.div>
    </div>
  );
}
