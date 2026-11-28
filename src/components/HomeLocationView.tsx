import React, { useState } from 'react';
import { HomeLocation, FamilyMember } from '../types';
import { HomeMapView } from './HomeMapView';
import { 
  MapPin, 
  Wifi, 
  Key, 
  Car, 
  PhoneCall, 
  ShieldAlert, 
  Share2, 
  Copy, 
  Check, 
  ExternalLink, 
  Edit, 
  Info,
  Hospital,
  Zap,
  QrCode,
  X
} from 'lucide-react';

interface HomeLocationViewProps {
  homeLocation: HomeLocation;
  familyMembers: FamilyMember[];
  onUpdateHomeLocation: (updated: HomeLocation) => void;
}

export const HomeLocationView: React.FC<HomeLocationViewProps> = ({
  homeLocation,
  familyMembers,
  onUpdateHomeLocation,
}) => {
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [editFormData, setEditFormData] = useState<HomeLocation>(homeLocation);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 2500);
  };

  const fullAddressString = `${homeLocation.address}, ${homeLocation.city}, ${homeLocation.state} ${homeLocation.zipCode}, ${homeLocation.country}`;
  const mapsDirectionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddressString)}`;

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateHomeLocation(editFormData);
    setIsEditing(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Actions */}
      <div className="bg-white rounded-3xl p-6 border border-[#F3F4F6] shadow-sm flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs uppercase tracking-widest font-medium text-blue-600">
              Residence Presence
            </span>
            <span className="text-xs text-[#9CA3AF] font-mono">
              GPS: {homeLocation.lat.toFixed(4)}, {homeLocation.lng.toFixed(4)}
            </span>
          </div>
          <h1 className="text-3xl md:text-4xl font-light text-[#1A1A1A] tracking-tight flex items-center gap-2">
            <MapPin className="w-8 h-8 text-blue-600 shrink-0" />
            {homeLocation.homeName}
          </h1>
          <p className="text-[#6B7280] text-sm mt-1 font-normal">
            {fullAddressString}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => copyToClipboard(fullAddressString, 'address')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-[#F8F9FA] hover:bg-[#E5E7EB] text-[#1A1A1A] border border-[#E5E7EB] transition-colors"
          >
            {copiedField === 'address' ? (
              <>
                <Check className="w-4 h-4 text-emerald-600" />
                <span>Address Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-[#6B7280]" />
                <span>Copy Address</span>
              </>
            )}
          </button>

          <a
            href={mapsDirectionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-100 transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Maps Directions</span>
          </a>

          <button
            onClick={() => setIsShareModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-200 transition-colors"
          >
            <Share2 className="w-4 h-4" />
            <span>Share Access Card</span>
          </button>

          <button
            onClick={() => {
              setEditFormData(homeLocation);
              setIsEditing(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-[#1A1A1A] hover:bg-slate-800 text-white shadow-sm transition-colors"
          >
            <Edit className="w-4 h-4" />
            <span>Edit Info</span>
          </button>
        </div>
      </div>

      {/* Interactive Map */}
      <div className="space-y-3">
        <HomeMapView homeLocation={homeLocation} familyMembers={familyMembers} />
        
        {/* Family Status Pill Bar beneath Map */}
        <div className="bg-white rounded-2xl p-4 border border-[#F3F4F6] shadow-sm flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-[#1A1A1A] flex items-center gap-1.5">
            👨‍👩‍👧‍👦 Family Network Presence:
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {familyMembers.map((member) => (
              <div
                key={member.id}
                className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#F8F9FA] border border-[#E5E7EB] text-[#1A1A1A]"
              >
                <span className={`w-2 h-2 rounded-full ${member.avatarColor}`}></span>
                <span className="font-semibold">{member.name}:</span>
                <span className="text-[#6B7280]">{member.statusMessage}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Grid of Home Access & Utility Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Wi-Fi Card */}
        <div className="bg-white rounded-2xl p-5 border border-[#F3F4F6] shadow-sm relative overflow-hidden hover:border-blue-200 transition-colors">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3 font-bold">
            <Wifi className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-[#1A1A1A] text-sm">Household Wi-Fi</h3>
          <p className="text-xs text-[#9CA3AF] mt-0.5">Guest & Family Network</p>
          <div className="mt-3 bg-[#F8F9FA] p-3 rounded-xl border border-[#E5E7EB] text-xs space-y-1.5">
            <div className="flex justify-between items-center text-[#6B7280]">
              <span>SSID:</span>
              <span className="font-medium text-[#1A1A1A] font-mono">{homeLocation.wifiName}</span>
            </div>
            <div className="flex justify-between items-center text-[#6B7280] pt-1 border-t border-[#E5E7EB]">
              <span>Password:</span>
              <span className="font-medium text-[#1A1A1A] font-mono">{homeLocation.wifiPassword}</span>
            </div>
          </div>
          <button
            onClick={() => copyToClipboard(`Wi-Fi: ${homeLocation.wifiName} | Password: ${homeLocation.wifiPassword}`, 'wifi')}
            className="mt-3 w-full py-1.5 px-3 rounded-xl text-xs font-medium bg-blue-50 hover:bg-blue-100 text-blue-600 flex items-center justify-center gap-1.5 transition-colors"
          >
            {copiedField === 'wifi' ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>Wi-Fi Info Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-blue-600" />
                <span>Copy Wi-Fi Details</span>
              </>
            )}
          </button>
        </div>

        {/* Gate & Entry Code Card */}
        <div className="bg-white rounded-2xl p-5 border border-[#F3F4F6] shadow-sm relative overflow-hidden hover:border-blue-200 transition-colors">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3 font-bold">
            <Key className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-[#1A1A1A] text-sm">Gate & Access Pin</h3>
          <p className="text-xs text-[#9CA3AF] mt-0.5">Smart lock & entry codes</p>
          <div className="mt-3 bg-[#F8F9FA] p-3 rounded-xl border border-[#E5E7EB] text-xs space-y-1">
            <div className="flex justify-between items-center text-[#6B7280]">
              <span>Gate / Front Lock:</span>
              <span className="font-bold text-emerald-700 font-mono text-sm bg-emerald-50 px-2.5 py-0.5 rounded-lg border border-emerald-200">
                {homeLocation.gateCode}
              </span>
            </div>
          </div>
          <button
            onClick={() => copyToClipboard(homeLocation.gateCode, 'gate')}
            className="mt-3 w-full py-1.5 px-3 rounded-xl text-xs font-medium bg-emerald-50 hover:bg-emerald-100 text-emerald-800 flex items-center justify-center gap-1.5 transition-colors"
          >
            {copiedField === 'gate' ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>Pin Code Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-emerald-600" />
                <span>Copy Gate Code</span>
              </>
            )}
          </button>
        </div>

        {/* Parking Instructions */}
        <div className="bg-white rounded-2xl p-5 border border-[#F3F4F6] shadow-sm relative overflow-hidden hover:border-blue-200 transition-colors">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3 font-bold">
            <Car className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-[#1A1A1A] text-sm">Parking Directions</h3>
          <p className="text-xs text-[#9CA3AF] mt-0.5">Driveway & visitor spots</p>
          <div className="mt-3 bg-[#F8F9FA] p-3 rounded-xl border border-[#E5E7EB] text-xs text-[#4B5563] leading-relaxed min-h-[60px]">
            {homeLocation.parkingInfo}
          </div>
        </div>

        {/* Utilities & Maintenance Notes */}
        <div className="bg-white rounded-2xl p-5 border border-[#F3F4F6] shadow-sm relative overflow-hidden hover:border-blue-200 transition-colors">
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-3 font-bold">
            <Zap className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-[#1A1A1A] text-sm">Utility Locations</h3>
          <p className="text-xs text-[#9CA3AF] mt-0.5">Water shutoff & breaker box</p>
          <div className="mt-3 bg-[#F8F9FA] p-3 rounded-xl border border-[#E5E7EB] text-xs text-[#4B5563] leading-relaxed min-h-[60px]">
            {homeLocation.notes}
          </div>
        </div>
      </div>

      {/* Emergency & Dispatch Information Section */}
      <div className="bg-blue-600 p-6 md:p-8 rounded-3xl text-white shadow-lg shadow-blue-200 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/20 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 text-white flex items-center justify-center font-bold border border-white/20">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest opacity-80 mb-0.5">Home Safety & Response</p>
              <h3 className="text-2xl font-light">Emergency Contacts & Dispatch</h3>
            </div>
          </div>
          <div className="text-xs bg-white/10 border border-white/20 px-3 py-1.5 rounded-full text-white flex items-center gap-1.5">
            <Info className="w-4 h-4 text-white" />
            <span>Direct Residence Coordinates Registered</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white/10 p-4 rounded-2xl border border-white/10 backdrop-blur-xs">
            <span className="text-[11px] uppercase tracking-widest text-blue-100 font-medium">Police Dispatch</span>
            <div className="text-xl font-semibold text-white mt-1 flex items-center gap-2">
              <PhoneCall className="w-4 h-4" />
              {homeLocation.policePhone}
            </div>
          </div>

          <div className="bg-white/10 p-4 rounded-2xl border border-white/10 backdrop-blur-xs">
            <span className="text-[11px] uppercase tracking-widest text-blue-100 font-medium">Fire & Rescue</span>
            <div className="text-xl font-semibold text-white mt-1 flex items-center gap-2">
              <PhoneCall className="w-4 h-4" />
              {homeLocation.firePhone}
            </div>
          </div>

          <div className="bg-white/10 p-4 rounded-2xl border border-white/10 backdrop-blur-xs">
            <span className="text-[11px] uppercase tracking-widest text-blue-100 font-medium">Household Emergency</span>
            <div className="text-sm font-semibold text-white mt-1 flex items-center gap-2">
              <PhoneCall className="w-4 h-4" />
              {homeLocation.emergencyPhone}
            </div>
          </div>

          <div className="bg-white/10 p-4 rounded-2xl border border-white/10 backdrop-blur-xs">
            <span className="text-[11px] uppercase tracking-widest text-blue-100 font-medium flex items-center gap-1">
              <Hospital className="w-3.5 h-3.5 text-white" />
              Nearest Hospital
            </span>
            <div className="text-xs text-white mt-1 font-medium">
              {homeLocation.hospitalNearby}
            </div>
          </div>
        </div>
      </div>

      {/* Edit Home Location Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-[1000] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Edit className="w-5 h-5 text-amber-500" />
                Edit Home Location & Access Details
              </h3>
              <button
                onClick={() => setIsEditing(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="mt-4 space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Residence / Home Name</label>
                  <input
                    type="text"
                    required
                    value={editFormData.homeName}
                    onChange={(e) => setEditFormData({ ...editFormData, homeName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Street Address</label>
                  <input
                    type="text"
                    required
                    value={editFormData.address}
                    onChange={(e) => setEditFormData({ ...editFormData, address: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={editFormData.city}
                    onChange={(e) => setEditFormData({ ...editFormData, city: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">State / Zip / Country</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="State"
                      value={editFormData.state}
                      onChange={(e) => setEditFormData({ ...editFormData, state: e.target.value })}
                      className="w-1/3 px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500/20 outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Zip"
                      value={editFormData.zipCode}
                      onChange={(e) => setEditFormData({ ...editFormData, zipCode: e.target.value })}
                      className="w-1/3 px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500/20 outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Country"
                      value={editFormData.country}
                      onChange={(e) => setEditFormData({ ...editFormData, country: e.target.value })}
                      className="w-1/3 px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500/20 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">GPS Coordinates (Latitude, Longitude)</label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      step="any"
                      placeholder="Lat"
                      value={editFormData.lat}
                      onChange={(e) => setEditFormData({ ...editFormData, lat: parseFloat(e.target.value) || 0 })}
                      className="w-1/2 px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500/20 outline-none"
                    />
                    <input
                      type="number"
                      step="any"
                      placeholder="Lng"
                      value={editFormData.lng}
                      onChange={(e) => setEditFormData({ ...editFormData, lng: parseFloat(e.target.value) || 0 })}
                      className="w-1/2 px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500/20 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Wi-Fi Name & Password</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Wi-Fi SSID"
                      value={editFormData.wifiName}
                      onChange={(e) => setEditFormData({ ...editFormData, wifiName: e.target.value })}
                      className="w-1/2 px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500/20 outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Password"
                      value={editFormData.wifiPassword}
                      onChange={(e) => setEditFormData({ ...editFormData, wifiPassword: e.target.value })}
                      className="w-1/2 px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500/20 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Gate / Door Pin Code</label>
                  <input
                    type="text"
                    value={editFormData.gateCode}
                    onChange={(e) => setEditFormData({ ...editFormData, gateCode: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500/20 outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Emergency Phone Number</label>
                  <input
                    type="text"
                    value={editFormData.emergencyPhone}
                    onChange={(e) => setEditFormData({ ...editFormData, emergencyPhone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500/20 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Parking Directions</label>
                <textarea
                  rows={2}
                  value={editFormData.parkingInfo}
                  onChange={(e) => setEditFormData({ ...editFormData, parkingInfo: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500/20 outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Utility & Breaker Notes</label>
                <textarea
                  rows={2}
                  value={editFormData.notes}
                  onChange={(e) => setEditFormData({ ...editFormData, notes: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500/20 outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-semibold shadow-sm"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Share Access Card Modal */}
      {isShareModalOpen && (
        <div className="fixed inset-0 z-[1000] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 text-center">
            <div className="flex justify-end">
              <button onClick={() => setIsShareModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center mx-auto mb-3">
              <QrCode className="w-6 h-6" />
            </div>

            <h3 className="text-lg font-bold text-slate-900">{homeLocation.homeName} Access Pass</h3>
            <p className="text-xs text-slate-500 mt-1">Share this card with visiting relatives, friends, or house sitters.</p>

            <div className="my-4 p-4 bg-slate-50 rounded-xl border border-slate-200/80 text-left text-xs space-y-2 font-mono">
              <p>📍 <strong>Address:</strong> {fullAddressString}</p>
              <p>📶 <strong>Wi-Fi:</strong> {homeLocation.wifiName} | <strong>Pass:</strong> {homeLocation.wifiPassword}</p>
              <p>🔑 <strong>Gate Code:</strong> {homeLocation.gateCode}</p>
              <p>🚗 <strong>Parking:</strong> {homeLocation.parkingInfo}</p>
            </div>

            <button
              onClick={() => {
                const cardText = `🏡 ${homeLocation.homeName}\n📍 Address: ${fullAddressString}\n📶 Wi-Fi: ${homeLocation.wifiName} (Pass: ${homeLocation.wifiPassword})\n🔑 Gate Code: ${homeLocation.gateCode}\n🚗 Parking: ${homeLocation.parkingInfo}`;
                copyToClipboard(cardText, 'shareCard');
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              {copiedField === 'shareCard' ? (
                <>
                  <Check className="w-4 h-4 text-white" />
                  <span>Full Guest Pass Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-white" />
                  <span>Copy Pass Text to Clipboard</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
