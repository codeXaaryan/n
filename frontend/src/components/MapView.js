import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, Navigation, AlertTriangle } from 'lucide-react';
import { apiClient } from '@/App';
import { toast } from 'sonner';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

const MapView = ({ tourist }) => {
  const [currentLocation, setCurrentLocation] = useState({ lat: 48.8566, lng: 2.3522 }); // Default: Paris
  const [geoZones, setGeoZones] = useState([]);
  const [tracking, setTracking] = useState(false);

  useEffect(() => {
    fetchGeoZones();
    getCurrentLocation();
  }, []);

  const fetchGeoZones = async () => {
    try {
      const response = await apiClient.get('/geozones');
      setGeoZones(response.data);
    } catch (error) {
      console.error('Error fetching geo zones:', error);
    }
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setCurrentLocation(location);
          trackLocation(location);
        },
        (error) => {
          console.error('Geolocation error:', error);
          toast.error('Could not get your location');
        }
      );
    }
  };

  const trackLocation = async (location) => {
    try {
      const response = await apiClient.post('/location/track', {
        tourist_id: tourist.id,
        location: location
      });
      
      if (response.data.alerts && response.data.alerts.length > 0) {
        response.data.alerts.forEach(alert => {
          toast.warning(alert.message);
        });
      }
    } catch (error) {
      console.error('Error tracking location:', error);
    }
  };

  const handleSOSClick = async () => {
    try {
      const response = await apiClient.post('/sos', {
        tourist_id: tourist.id,
        location: currentLocation,
        message: 'Emergency SOS alert triggered'
      });
      
      toast.success(
        <div>
          <p className="font-semibold">SOS Alert Sent!</p>
          <p className="text-sm">Emergency services have been notified</p>
          <p className="text-sm">Contact: {response.data.emergency_contact}</p>
        </div>
      );
    } catch (error) {
      console.error('Error sending SOS:', error);
      toast.error('Failed to send SOS alert');
    }
  };

  const getRiskAssessment = async () => {
    try {
      toast.loading('Getting AI risk assessment...');
      const response = await apiClient.get(`/ai/risk-assessment?lat=${currentLocation.lat}&lng=${currentLocation.lng}`);
      toast.dismiss();
      toast.info(
        <div>
          <p className="font-semibold">Location Risk Assessment</p>
          <p className="text-sm mt-1">{response.data.assessment}</p>
        </div>,
        { duration: 8000 }
      );
    } catch (error) {
      toast.dismiss();
      console.error('Error getting risk assessment:', error);
      toast.error('Failed to get risk assessment');
    }
  };

  const getZoneColor = (type) => {
    const colors = {
      safe: '#10b981',
      danger: '#ef4444',
      restricted: '#f59e0b'
    };
    return colors[type] || '#6b7280';
  };

  return (
    <div className="space-y-4" data-testid="map-view">
      {/* Action Buttons */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Button
          onClick={getCurrentLocation}
          className="bg-blue-600 hover:bg-blue-700 text-white"
          data-testid="btn-current-location"
        >
          <Navigation className="w-4 h-4 mr-2" />
          Update Location
        </Button>
        
        <Button
          onClick={getRiskAssessment}
          className="bg-purple-600 hover:bg-purple-700 text-white"
          data-testid="btn-risk-assessment"
        >
          <AlertCircle className="w-4 h-4 mr-2" />
          AI Risk Assessment
        </Button>

        <Button
          onClick={handleSOSClick}
          className="bg-red-600 hover:bg-red-700 text-white font-bold"
          data-testid="btn-sos"
        >
          <AlertTriangle className="w-4 h-4 mr-2" />
          SOS EMERGENCY
        </Button>
      </div>

      {/* Map */}
      <Card className="overflow-hidden" data-testid="map-card">
        <CardHeader>
          <CardTitle>Live Location & Geo-Fencing</CardTitle>
        </CardHeader>
        <CardContent>
          <div style={{ height: '500px', width: '100%' }} data-testid="map-container">
            <MapContainer
              center={[currentLocation.lat, currentLocation.lng]}
              zoom={13}
              style={{ height: '100%', width: '100%' }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              
              {/* Current Location Marker */}
              <Marker position={[currentLocation.lat, currentLocation.lng]}>
                <Popup>
                  <div>
                    <strong>Your Current Location</strong>
                    <br />
                    <small>{currentLocation.lat.toFixed(4)}, {currentLocation.lng.toFixed(4)}</small>
                  </div>
                </Popup>
              </Marker>

              {/* Geo Zones */}
              {geoZones.map((zone) => (
                zone.coordinates.length > 0 && (
                  <Circle
                    key={zone.id}
                    center={[zone.coordinates[0][0], zone.coordinates[0][1]]}
                    radius={500}
                    pathOptions={{
                      color: getZoneColor(zone.type),
                      fillColor: getZoneColor(zone.type),
                      fillOpacity: 0.2
                    }}
                  >
                    <Popup>
                      <div>
                        <strong>{zone.name}</strong>
                        <br />
                        Type: {zone.type}
                        <br />
                        {zone.description}
                      </div>
                    </Popup>
                  </Circle>
                )
              ))}

              <RecenterMap center={[currentLocation.lat, currentLocation.lng]} />
            </MapContainer>
          </div>
        </CardContent>
      </Card>

      {/* Legend */}
      <Card data-testid="map-legend">
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-6">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 rounded-full bg-green-500"></div>
              <span className="text-sm">Safe Zone</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 rounded-full bg-red-500"></div>
              <span className="text-sm">Danger Zone</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 rounded-full bg-orange-500"></div>
              <span className="text-sm">Restricted Zone</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Component to recenter map when location changes
const RecenterMap = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
};

export default MapView;
