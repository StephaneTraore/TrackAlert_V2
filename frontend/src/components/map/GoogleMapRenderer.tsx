import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, AlertTriangle, CheckCircle2, Clock, X, Car, Bike, Truck, Info } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Signalement {
  id: string;
  vehicleType: string;
  brand: string;
  model: string;
  color: string;
  licensePlate: string;
  description: string;
  location: {
    lat: number;
    lng: number;
    address: string;
  };
  date: string;
  status: "en_cours" | "retrouve" | "clos";
}

interface GoogleMapRendererProps {
  signalements: Signalement[];
  selectedSignalement: Signalement | null;
  onSignalementSelect: (signalement: Signalement | null) => void;
}

const GoogleMapRenderer = ({ signalements, selectedSignalement, onSignalementSelect }: GoogleMapRendererProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [markers, setMarkers] = useState<google.maps.Marker[]>([]);
  const [infoWindow, setInfoWindow] = useState<google.maps.InfoWindow | null>(null);
  const [showLegend, setShowLegend] = useState(true);

  const getVehicleIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case "voiture":
        return Car;
      case "vélo":
        return Bike;
      case "moto":
      case "scooter":
        return Truck;
      default:
        return Car;
    }
  };

  const getStatusColor = (status: string): string => {
    switch (status) {
      case "en_cours":
        return "#FFA500"; // Orange
      case "retrouve":
        return "#4CAF50"; // Green
      case "clos":
        return "#9E9E9E"; // Gray
      default:
        return "#FF0000"; // Red
    }
  };

  const getStatusLabel = (status: string): string => {
    switch (status) {
      case "en_cours":
        return "En cours";
      case "retrouve":
        return "Retrouvé";
      case "clos":
        return "Clos";
      default:
        return status;
    }
  };

  useEffect(() => {
    if (ref.current && !map) {
      const newMap = new google.maps.Map(ref.current, {
        center: { lat: 9.6412, lng: -13.5784 }, // Conakry, Guinée
        zoom: 10,
        styles: [
          {
            featureType: "all",
            elementType: "geometry",
            stylers: [{ color: "#f5f5f5" }]
          },
          {
            featureType: "water",
            elementType: "geometry",
            stylers: [{ color: "#e9e9e9" }]
          },
          {
            featureType: "water",
            elementType: "labels.text.fill",
            stylers: [{ color: "#9e9e9e" }]
          }
        ]
      });
      setMap(newMap);
      setInfoWindow(new google.maps.InfoWindow());
    }
  }, [ref, map]);

  useEffect(() => {
    if (map && signalements.length > 0) {
      console.log('Création des marqueurs pour les signalements:', signalements);
      
      // Clear existing markers
      markers.forEach(marker => marker.setMap(null));
      const newMarkers: google.maps.Marker[] = [];

      signalements.forEach(signalement => {
        console.log('Création du marqueur pour:', signalement);
        
        const VehicleIcon = getVehicleIcon(signalement.vehicleType);
        
        // Create SVG marker
        const markerSvg = `
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="20" cy="20" r="16" fill="${getStatusColor(signalement.status)}" stroke="white" stroke-width="2"/>
            <path d="${VehicleIcon.toString()}" fill="white" transform="translate(12, 12) scale(0.7)"/>
          </svg>
        `;

        const marker = new google.maps.Marker({
          position: {
            lat: signalement.location.lat,
            lng: signalement.location.lng
          },
          map,
          title: `${signalement.brand} ${signalement.model}`,
          animation: google.maps.Animation.DROP,
          icon: {
            url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(markerSvg),
            scaledSize: new google.maps.Size(40, 40)
          }
        });

        marker.addListener("click", () => {
          console.log('Marqueur cliqué:', signalement);
          onSignalementSelect(signalement);
          if (infoWindow) {
            infoWindow.close();
          }
        });

        newMarkers.push(marker);
      });

      setMarkers(newMarkers);

      // Fit bounds to show all markers
      const bounds = new google.maps.LatLngBounds();
      newMarkers.forEach(marker => {
        const position = marker.getPosition();
        if (position) {
          bounds.extend(position);
        }
      });
      
      if (!bounds.isEmpty()) {
        map.fitBounds(bounds);
      } else {
        // Si aucun marqueur n'a de position valide, centrer sur Paris
        map.setCenter({ lat: 48.8566, lng: 2.3522 });
        map.setZoom(12);
      }
    }
  }, [map, signalements, infoWindow]);

  return (
    <div className="relative h-full w-full rounded-lg overflow-hidden">
      <div ref={ref} className="h-full w-full" />
      
      {/* Legend */}
      <div className="absolute top-4 right-4 bg-white rounded-lg shadow-lg p-4 max-w-xs">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold flex items-center gap-2">
            <Info className="h-4 w-4" />
            Légende
          </h3>
          <Button
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0"
            onClick={() => setShowLegend(!showLegend)}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
        
        <AnimatePresence>
          {showLegend && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="space-y-4"
            >
              {/* Status Legend */}
              <div>
                <p className="text-sm font-medium mb-2">Statut</p>
                <div className="space-y-2">
                  {["en_cours", "retrouve", "clos"].map((status) => (
                    <div key={status} className="flex items-center gap-2">
                      <div
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: getStatusColor(status) }}
                      />
                      <span className="text-sm">{getStatusLabel(status)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Vehicle Types Legend */}
              <div>
                <p className="text-sm font-medium mb-2">Types de véhicules</p>
                <div className="space-y-2">
                  {[
                    { type: "voiture", icon: <Car className="h-4 w-4" /> },
                    { type: "moto", icon: <Truck className="h-4 w-4" /> },
                    { type: "vélo", icon: <Bike className="h-4 w-4" /> }
                  ].map(({ type, icon }) => (
                    <div key={type} className="flex items-center gap-2">
                      <div className="w-4 h-4 flex items-center justify-center">
                        {icon}
                      </div>
                      <span className="text-sm capitalize">{type}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      
      {/* Selected Signalement Info */}
      <AnimatePresence>
        {selectedSignalement && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-4 left-4 right-4 bg-white rounded-lg shadow-xl p-4"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="font-bold text-lg">
                  {selectedSignalement.brand} {selectedSignalement.model}
                </h3>
                <p className="text-sm text-gray-600 flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  {selectedSignalement.location.address || 'Adresse non spécifiée'}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-xs bg-neutral-200 text-neutral-900 px-2 py-1 rounded-full">
                    {selectedSignalement.vehicleType}
                  </span>
                  <span className="text-xs bg-gray-100 text-gray-800 px-2 py-1 rounded-full">
                    {selectedSignalement.licensePlate}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {selectedSignalement.status === "en_cours" && (
                  <Clock className="h-5 w-5 text-orange-500" />
                )}
                {selectedSignalement.status === "retrouve" && (
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                )}
                {selectedSignalement.status === "clos" && (
                  <AlertTriangle className="h-5 w-5 text-gray-500" />
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onSignalementSelect(null)}
                  className="hover:bg-gray-100 -mr-2"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default GoogleMapRenderer;