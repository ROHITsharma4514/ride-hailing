import React, { useState, useEffect } from 'react'
import { LoadScript, GoogleMap, Marker } from '@react-google-maps/api'

const containerStyle = {
    width: '100%',
    height: '100%',
};

const center = {
    lat: 28.6139, // Default to Delhi
    lng: 77.2090
};

const LiveTracking = () => {
    const [ currentPosition, setCurrentPosition ] = useState(center);

    useEffect(() => {
        // Get initial position
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    setCurrentPosition({
                        lat: latitude,
                        lng: longitude
                    });
                },
                (error) => {
                    console.error('Error getting location:', error);
                }
            );

            // Watch position changes
            const watchId = navigator.geolocation.watchPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    console.log('Position updated:', latitude, longitude);
                    setCurrentPosition({
                        lat: latitude,
                        lng: longitude
                    });
                },
                (error) => {
                    console.error('Error watching location:', error);
                },
                {
                    enableHighAccuracy: true,
                    timeout: 5000,
                    maximumAge: 0
                }
            );

            return () => navigator.geolocation.clearWatch(watchId);
        }
    }, []);

    // Fallback: Show static map image when Google Maps API is not available
    if (!import.meta.env.VITE_GOOGLE_MAPS_API_KEY) {
        return (
            <div className='w-full h-full flex items-center justify-center bg-gray-200'>
                <div className='text-center p-4'>
                    <i className="ri-map-pin-line text-6xl text-gray-400 mb-4"></i>
                    <p className='text-gray-600'>Live tracking map</p>
                    <p className='text-sm text-gray-500 mt-2'>
                        Location: {currentPosition.lat.toFixed(4)}, {currentPosition.lng.toFixed(4)}
                    </p>
                </div>
            </div>
        );
    }

    return (
        <LoadScript googleMapsApiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY}>
            <GoogleMap
                mapContainerStyle={containerStyle}
                center={currentPosition}
                zoom={15}
                options={{
                    zoomControl: true,
                    streetViewControl: false,
                    mapTypeControl: false,
                    fullscreenControl: false,
                }}
            >
                <Marker position={currentPosition} />
            </GoogleMap>
        </LoadScript>
    )
}

export default LiveTracking