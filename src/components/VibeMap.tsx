"use client";

import { useEffect, useState } from "react";
import Map, { Marker, Popup } from "react-map-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { Box, Typography, Paper } from "@mui/material";
import { Location } from "@/types";

interface VibeMapProps {
  locations: Location[];
  vibe: string;
}

const VibeMap = ({ locations, vibe }: VibeMapProps) => {
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [viewState, setViewState] = useState({
    longitude: locations[0]?.longitude || -97.7431,
    latitude: locations[0]?.latitude || 30.2672,
    zoom: 12
  });

  useEffect(() => {
    if (locations.length > 0) {
      // Filter valid locations with coordinates
      const validLocations = locations.filter(
        (loc) =>
          typeof loc.latitude === "number" && typeof loc.longitude === "number" && !isNaN(loc.latitude) && !isNaN(loc.longitude)
      );

      if (validLocations.length > 0) {
        // Calculate center point of all valid locations
        const avgLat = validLocations.reduce((sum, loc) => sum + loc.latitude, 0) / validLocations.length;
        const avgLng = validLocations.reduce((sum, loc) => sum + loc.longitude, 0) / validLocations.length;

        setViewState((prev) => ({
          ...prev,
          latitude: avgLat,
          longitude: avgLng,
          zoom: validLocations.length === 1 ? 14 : 12
        }));
      }
    }
  }, [locations]);

  if (!process.env.NEXT_PUBLIC_MAPBOX_TOKEN) {
    return (
      <Box
        sx={{
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          bgcolor: "grey.100"
        }}
      >
        <Typography color="error">
          Mapbox token is not configured. Please add NEXT_PUBLIC_MAPBOX_TOKEN to your .env file.
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ width: "100%", height: "100%", position: "relative" }}>
      <Map
        {...viewState}
        onMove={(evt) => setViewState(evt.viewState)}
        mapboxAccessToken={process.env.NEXT_PUBLIC_MAPBOX_TOKEN}
        style={{ width: "100%", height: "100%" }}
        mapStyle="mapbox://styles/mapbox/streets-v12"
      >
        {locations
          .filter(
            (loc) =>
              typeof loc.latitude === "number" &&
              typeof loc.longitude === "number" &&
              !isNaN(loc.latitude) &&
              !isNaN(loc.longitude)
          )
          .map((location, index) => (
            <Marker key={index} longitude={location.longitude} latitude={location.latitude} anchor="bottom">
              <Box
                role="button"
                tabIndex={0}
                aria-label={`Location ${index + 1}: ${location.name}`}
                onClick={() => setSelectedLocation(location)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedLocation(location);
                  }
                }}
                sx={{
                  cursor: "pointer",
                  bgcolor: "primary.main",
                  color: "white",
                  borderRadius: "50%",
                  width: 32,
                  height: 32,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "1.2rem",
                  fontWeight: "bold",
                  boxShadow: 2,
                  "&:hover": {
                    transform: "scale(1.1)",
                    transition: "transform 0.2s"
                  },
                  "&:focus": {
                    outline: "2px solid",
                    outlineColor: "primary.dark",
                    outlineOffset: 2
                  }
                }}
              >
                {index + 1}
              </Box>
            </Marker>
          ))}

        {selectedLocation && (
          <Popup
            longitude={selectedLocation.longitude}
            latitude={selectedLocation.latitude}
            anchor="top"
            onClose={() => setSelectedLocation(null)}
            closeOnClick={false}
          >
            <Paper sx={{ p: 2, maxWidth: 250 }}>
              <Typography variant="h6" gutterBottom>
                {selectedLocation.name}
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                {selectedLocation.type}
              </Typography>
              <Typography variant="body2" sx={{ mt: 1 }}>
                {selectedLocation.description}
              </Typography>
              {selectedLocation.address && (
                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: "block" }}>
                  {selectedLocation.address}
                </Typography>
              )}
            </Paper>
          </Popup>
        )}
      </Map>
    </Box>
  );
};

export default VibeMap;
