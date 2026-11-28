import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { HomeLocation, FamilyMember } from '../types';

interface HomeMapViewProps {
  homeLocation: HomeLocation;
  familyMembers: FamilyMember[];
  onSelectMember?: (member: FamilyMember) => void;
}

export const HomeMapView: React.FC<HomeMapViewProps> = ({
  homeLocation,
  familyMembers,
  onSelectMember,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Destroy previous instance if re-rendering
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const homeLat = homeLocation.lat || 44.0462;
    const homeLng = homeLocation.lng || -123.0220;

    const map = L.map(mapContainerRef.current, {
      center: [homeLat, homeLng],
      zoom: 14,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    // Create Home Icon Marker
    const homeIconHtml = `
      <div class="relative flex items-center justify-center w-10 h-10 bg-blue-600 text-white rounded-full shadow-lg border-2 border-white ring-4 ring-blue-600/20">
        <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
          <polyline points="9 22 9 12 15 12 15 22"></polyline>
        </svg>
      </div>
    `;

    const homeIcon = L.divIcon({
      html: homeIconHtml,
      className: 'custom-home-marker',
      iconSize: [40, 40],
      iconAnchor: [20, 20],
      popupAnchor: [0, -20],
    });

    const homeMarker = L.marker([homeLat, homeLng], { icon: homeIcon }).addTo(map);
    homeMarker.bindPopup(`
      <div class="p-1 text-[#1A1A1A] font-sans">
        <h4 class="font-bold text-sm text-blue-600">${homeLocation.homeName || 'Home Base'}</h4>
        <p class="text-xs text-[#6B7280] mt-1">${homeLocation.address}, ${homeLocation.city}</p>
        <div class="mt-2 text-xs bg-blue-50 text-blue-800 p-1.5 rounded border border-blue-100">
          📍 Latitude: ${homeLat.toFixed(4)}, Longitude: ${homeLng.toFixed(4)}
        </div>
      </div>
    `);

    // Create Family Member Markers
    familyMembers.forEach((member) => {
      const isAtHome = member.status === 'at_home';
      // Slight offset if at home so markers don't overlap completely
      const memberLat = isAtHome ? homeLat + (Math.random() - 0.5) * 0.001 : member.lat;
      const memberLng = isAtHome ? homeLng + (Math.random() - 0.5) * 0.001 : member.lng;

      const initials = member.name.split(' ').map(n => n[0]).join('').substring(0, 2);
      
      const memberIconHtml = `
        <div class="relative group cursor-pointer">
          <div class="flex items-center justify-center w-9 h-9 ${member.avatarColor} text-white font-bold text-xs rounded-full shadow-md border-2 border-white ring-2 ring-slate-900/10 hover:scale-110 transition-transform">
            ${initials}
          </div>
          <div class="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white ${
            member.status === 'at_home' ? 'bg-emerald-500' :
            member.status === 'school' ? 'bg-blue-500' :
            member.status === 'work' ? 'bg-indigo-500' :
            member.status === 'shopping' ? 'bg-amber-500' : 'bg-slate-400'
          }"></div>
        </div>
      `;

      const memberIcon = L.divIcon({
        html: memberIconHtml,
        className: 'custom-member-marker',
        iconSize: [36, 36],
        iconAnchor: [18, 18],
        popupAnchor: [0, -18],
      });

      const memberMarker = L.marker([memberLat, memberLng], { icon: memberIcon }).addTo(map);
      
      const statusBadge = 
        member.status === 'at_home' ? '🏡 At Home' :
        member.status === 'school' ? '🏫 At School' :
        member.status === 'work' ? '💼 At Work' :
        member.status === 'shopping' ? '🛒 Shopping' : '📍 Away';

      memberMarker.bindPopup(`
        <div class="p-1 text-slate-900 font-sans min-w-[160px]">
          <div class="flex items-center gap-2">
            <div class="w-6 h-6 rounded-full ${member.avatarColor} text-white flex items-center justify-center text-xs font-bold">
              ${initials}
            </div>
            <div>
              <h5 class="font-bold text-xs">${member.name}</h5>
              <p class="text-[10px] text-slate-500">${member.relation}</p>
            </div>
          </div>
          <div class="mt-2 text-xs">
            <span class="inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700">
              ${statusBadge}
            </span>
            <p class="text-xs text-slate-600 mt-1 italic font-sans border-l-2 border-slate-300 pl-1.5">"${member.statusMessage}"</p>
            <p class="text-[10px] text-slate-400 mt-1">Updated ${member.lastCheckIn}</p>
          </div>
        </div>
      `);

      if (onSelectMember) {
        memberMarker.on('click', () => onSelectMember(member));
      }
    });

    mapInstanceRef.current = map;

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [homeLocation, familyMembers]);

  return (
    <div className="relative w-full h-[360px] md:h-[440px] rounded-2xl overflow-hidden border border-[#F3F4F6] shadow-sm bg-[#F8F9FA]">
      <div ref={mapContainerRef} className="w-full h-full" />
      <div className="absolute top-3 right-3 z-[400] bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-xl shadow-xs border border-[#E5E7EB] text-xs font-medium text-[#1A1A1A] flex items-center gap-2">
        <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse"></span>
        Live Residence Map
      </div>
    </div>
  );
};
