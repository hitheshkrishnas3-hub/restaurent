/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * DeliveryMap — Leaflet.js map initialized directly via a React ref.
 * Works in two modes:
 *   - "pinpoint": user clicks to place delivery location or uses device GPS; fires onLocationSet callback.
 *   - "tracking": displays a simulated scooter animation from restaurant to customer.
 */

import React, { useEffect, useRef, useCallback, useState } from 'react';
import { Navigation, Loader2, AlertCircle } from 'lucide-react';

// Restaurant fixed coordinates (Fruitstaurant Fruits Cafe — Edappady, Pala, Kottayam)
export const RESTAURANT_LAT = 9.7117351;
export const RESTAURANT_LNG = 76.7079243;

const BASE_DELIVERY_FEE = 30;   // ₹
const PER_KM_FEE = 15;          // ₹/km

// Haversine distance in km
function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function calcDeliveryFee(distKm: number): number {
  return Math.round(BASE_DELIVERY_FEE + distKm * PER_KM_FEE);
}

// ─── Types ─────────────────────────────────────────────────────────────────

interface PinpointProps {
  mode: 'pinpoint';
  onLocationSet: (lat: number, lng: number, distKm: number, fee: number) => void;
}

interface TrackingProps {
  mode: 'tracking';
  deliveryLat: number;
  deliveryLng: number;
  /** Set to true to animate the scooter from restaurant to customer */
  animate?: boolean;
}

type DeliveryMapProps = PinpointProps | TrackingProps;

// ─── Component ─────────────────────────────────────────────────────────────

declare const L: any; // Leaflet is loaded via CDN

export default function DeliveryMap(props: DeliveryMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const customerMarkerRef = useRef<any>(null);
  const scooterMarkerRef = useRef<any>(null);
  const animFrameRef = useRef<number | null>(null);

  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState('');

  const placeCustomerMarker = useCallback((lat: number, lng: number) => {
    const map = mapInstanceRef.current;
    if (!map || typeof L === 'undefined') return;

    const distKm = haversineKm(RESTAURANT_LAT, RESTAURANT_LNG, lat, lng);
    const fee = calcDeliveryFee(distKm);

    const customerIcon = L.divIcon({
      html: `<div style="width:32px;height:32px;background:#8B4513;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:3px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,0.3);">
               <span style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%) rotate(45deg);font-size:13px;">📍</span>
             </div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      className: '',
    });

    if (customerMarkerRef.current) map.removeLayer(customerMarkerRef.current);
    customerMarkerRef.current = L.marker([lat, lng], { icon: customerIcon })
      .addTo(map)
      .bindPopup(`<b>Your Location</b><br/>${distKm.toFixed(2)} km from Edappady, Pala<br/>Delivery fee: ₹${fee}`)
      .openPopup();

    // Draw a dashed line between restaurant and customer
    if ((map as any)._routeLine) map.removeLayer((map as any)._routeLine);
    (map as any)._routeLine = L.polyline(
      [[RESTAURANT_LAT, RESTAURANT_LNG], [lat, lng]],
      { color: '#8B4513', weight: 2, dashArray: '8, 8', opacity: 0.7 }
    ).addTo(map);

    map.fitBounds([[RESTAURANT_LAT, RESTAURANT_LNG], [lat, lng]], { padding: [40, 40] });
    if (props.mode === 'pinpoint') {
      props.onLocationSet(lat, lng, distKm, fee);
    }
  }, [props]);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported by your browser.');
      return;
    }
    setLocating(true);
    setGeoError('');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false);
        const { latitude: lat, longitude: lng } = position.coords;
        placeCustomerMarker(lat, lng);
      },
      (err) => {
        setLocating(false);
        setGeoError('Could not retrieve location. Please click on the map to pin manually.');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const initMap = useCallback(() => {
    if (!mapRef.current || typeof L === 'undefined') return;
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const map = L.map(mapRef.current, { zoomControl: true, scrollWheelZoom: true });
    mapInstanceRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    // Restaurant marker (always shown)
    const restaurantIcon = L.divIcon({
      html: `<div style="width:36px;height:36px;background:#3d2b1f;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:3px solid #f5e6d3;box-shadow:0 4px 12px rgba(0,0,0,0.4);display:flex;align-items:center;justify-content:center;">
               <span style="transform:rotate(45deg);font-size:14px;">🍃</span>
             </div>`,
      iconSize: [36, 36],
      iconAnchor: [18, 36],
      className: '',
    });

    L.marker([RESTAURANT_LAT, RESTAURANT_LNG], { icon: restaurantIcon })
      .addTo(map)
      .bindPopup('<b>Fruitstaurant Fruits Cafe</b><br/>Edappady, Pala, Kottayam, Kerala');

    if (props.mode === 'pinpoint') {
      map.setView([RESTAURANT_LAT, RESTAURANT_LNG], 14);

      map.on('click', (e: any) => {
        const { lat, lng } = e.latlng;
        setGeoError('');
        placeCustomerMarker(lat, lng);
      });
    } else {
      // Tracking mode
      const { deliveryLat, deliveryLng, animate } = props as TrackingProps;

      const customerIcon = L.divIcon({
        html: `<div style="width:32px;height:32px;background:#2d6a4f;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:3px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,0.3);">
                 <span style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%) rotate(45deg);font-size:13px;">🏠</span>
               </div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 32],
        className: '',
      });

      L.marker([deliveryLat, deliveryLng], { icon: customerIcon })
        .addTo(map)
        .bindPopup('<b>Your Delivery Address</b>');

      // Dashed route line
      L.polyline(
        [[RESTAURANT_LAT, RESTAURANT_LNG], [deliveryLat, deliveryLng]],
        { color: '#8B4513', weight: 2.5, dashArray: '10, 6', opacity: 0.6 }
      ).addTo(map);

      map.fitBounds([[RESTAURANT_LAT, RESTAURANT_LNG], [deliveryLat, deliveryLng]], {
        padding: [50, 50],
      });

      if (animate) {
        // Scooter marker
        const scooterIcon = L.divIcon({
          html: `<div style="font-size:22px;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.4));">🛵</div>`,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
          className: '',
        });

        scooterMarkerRef.current = L.marker([RESTAURANT_LAT, RESTAURANT_LNG], {
          icon: scooterIcon,
        }).addTo(map);

        // Animate along the route
        const steps = 200;
        let step = 0;
        const DURATION_MS = 8000;
        const interval = DURATION_MS / steps;

        const tick = () => {
          if (!scooterMarkerRef.current) return;
          const t = step / steps;
          const lat = RESTAURANT_LAT + (deliveryLat - RESTAURANT_LAT) * t;
          const lng = RESTAURANT_LNG + (deliveryLng - RESTAURANT_LNG) * t;
          scooterMarkerRef.current.setLatLng([lat, lng]);
          step++;
          if (step <= steps) {
            animFrameRef.current = window.setTimeout(tick, interval) as unknown as number;
          }
        };
        tick();
      }
    }
  }, [props, placeCustomerMarker]);

  useEffect(() => {
    const timer = setTimeout(initMap, 100);
    return () => {
      clearTimeout(timer);
      if (animFrameRef.current) clearTimeout(animFrameRef.current as unknown as number);
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="relative w-full h-full min-h-[260px]">
      {props.mode === 'pinpoint' && (
        <div className="absolute top-2 right-2 z-[400] flex flex-col items-end gap-1">
          <button
            id="use-my-location-btn"
            type="button"
            onClick={handleUseMyLocation}
            disabled={locating}
            className="bg-white/95 backdrop-blur-sm text-sand-800 border border-sand-300 shadow-md hover:bg-sand-100 text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            {locating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-coffee-600" />
            ) : (
              <Navigation className="w-3.5 h-3.5 text-coffee-600 fill-coffee-100" />
            )}
            <span>{locating ? 'Locating...' : 'Use My Location'}</span>
          </button>

          {geoError && (
            <div className="bg-red-50 text-red-700 border border-red-200 text-[11px] p-2 rounded-md shadow-md max-w-xs flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{geoError}</span>
            </div>
          )}
        </div>
      )}

      <div
        ref={mapRef}
        style={{ width: '100%', height: '100%', minHeight: '260px', borderRadius: '8px', zIndex: 0 }}
      />
    </div>
  );
}

