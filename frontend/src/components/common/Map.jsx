import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './Map.css';

// Fix for default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom red marker for Yelp style
const redIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const Map = ({ restaurants, center, zoom = 12, height = '400px' }) => {
  const defaultCenter = center || [37.7749, -122.4194]; // San Francisco default

  const validRestaurants = restaurants?.filter(
    r => r.restaurantInfo?.location?.coordinates?.lat && 
         r.restaurantInfo?.location?.coordinates?.lng
  ) || [];

  // Calculate center from restaurants if not provided
  const mapCenter = validRestaurants.length > 0 && !center
    ? [
        validRestaurants.reduce((sum, r) => sum + r.restaurantInfo.location.coordinates.lat, 0) / validRestaurants.length,
        validRestaurants.reduce((sum, r) => sum + r.restaurantInfo.location.coordinates.lng, 0) / validRestaurants.length
      ]
    : defaultCenter;

  return (
    <div className="map-container" style={{ height }}>
      <MapContainer
        center={mapCenter}
        zoom={zoom}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {validRestaurants.map((restaurant, index) => (
          <Marker
            key={restaurant._id || index}
            position={[
              restaurant.restaurantInfo.location.coordinates.lat,
              restaurant.restaurantInfo.location.coordinates.lng
            ]}
            icon={redIcon}
          >
            <Popup>
              <div className="map-popup">
                <h4>{restaurant.name}</h4>
                <p>{restaurant.restaurantInfo?.location?.address}</p>
                <p className="popup-rating">
                  ⭐ {restaurant.restaurantInfo?.averageRating?.toFixed(1) || 'New'} 
                  ({restaurant.restaurantInfo?.totalReviews || 0} reviews)
                </p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default Map;
