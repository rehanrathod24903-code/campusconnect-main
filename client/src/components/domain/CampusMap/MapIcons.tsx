import L from "leaflet";

// Helper to create custom div icons using raw SVG paths and tailwind classes
const createIcon = (svgPaths: string, color: string, isSelected: boolean = false) => {
  const highlightClasses = isSelected
    ? "ring-4 ring-amber-400 ring-offset-2 ring-offset-slate-900 scale-125 z-[500] shadow-2xl brightness-110"
    : "shadow-md hover:scale-110";

  const iconMarkup = `
    <div class="relative flex items-center justify-center w-9 h-9 rounded-md border-2 border-white ${color} text-white transition-all duration-200 ${highlightClasses}">
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide">${svgPaths}</svg>
      <div class="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-t-[7px] border-t-white"></div>
    </div>
  `;

  return L.divIcon({
    html: iconMarkup,
    className: `custom-marker-icon ${isSelected ? "selected-marker" : ""}`,
    iconSize: [36, 40],
    iconAnchor: [18, 40],
    popupAnchor: [0, -40],
  });
};

const BUILDING_PATH = `<rect width="16" height="20" x="4" y="2" rx="2" ry="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M8 10h.01"/><path d="M16 10h.01"/><path d="M8 14h.01"/><path d="M16 14h.01"/>`;
const CAMPUS_CENTER_PATH = `<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>`;
const ACADEMIC_PATH = `<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M6 12v5c0 2 2 3 6 3s6-1 6-3v-5"/>`;
const SOCIAL_PATH = `<path d="M10 2v2"/><path d="M14 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 0 1 4 4v1a2 2 0 0 1-2 2h-2"/><path d="M6 2v2"/>`;
const SPORTS_PATH = `<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.45 1-1 1H4v2h16v-2h-5c-.55 0-1-.45-1-1v-2.34"/><path d="M12 2a6 6 0 0 1 6 6v3.5c0 1.66-1.34 3-3 3H9c-1.66 0-3-1.34-3-3V8a6 6 0 0 1 6-6z"/>`;
const AUDITORIUM_PATH = `<path d="M2 10s3-3 3-8"/><path d="M22 10s-3-3-3-8"/><path d="M10 2c0 4.4-3.6 8-8 8"/><path d="M14 2c0 4.4 3.6 8 8 8"/><rect width="18" height="12" x="3" y="10" rx="2"/>`;
const DEFAULT_PATH = `<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>`;

// Standard Icons
export const CampusCenterIcon = createIcon(CAMPUS_CENTER_PATH, "bg-blue-700 ring-2 ring-blue-400", false);
export const BuildingIcon = createIcon(BUILDING_PATH, "bg-blue-600", false);
export const AcademicIcon = createIcon(ACADEMIC_PATH, "bg-indigo-600", false);
export const RoomIcon = createIcon(ACADEMIC_PATH, "bg-indigo-600", false);
export const SocialIcon = createIcon(SOCIAL_PATH, "bg-amber-600", false);
export const SportsIcon = createIcon(SPORTS_PATH, "bg-emerald-600", false);
export const AuditoriumIcon = createIcon(AUDITORIUM_PATH, "bg-purple-600", false);
export const DefaultIcon = createIcon(DEFAULT_PATH, "bg-blue-600", false);

// Highlighted / Selected Icons (for building selection on map)
export const SelectedCampusCenterIcon = createIcon(CAMPUS_CENTER_PATH, "bg-blue-900", true);
export const SelectedBuildingIcon = createIcon(BUILDING_PATH, "bg-blue-800", true);
export const SelectedAcademicIcon = createIcon(ACADEMIC_PATH, "bg-indigo-800", true);
export const SelectedSocialIcon = createIcon(SOCIAL_PATH, "bg-amber-800", true);
export const SelectedSportsIcon = createIcon(SPORTS_PATH, "bg-emerald-800", true);
export const SelectedAuditoriumIcon = createIcon(AUDITORIUM_PATH, "bg-purple-800", true);
export const SelectedDefaultIcon = createIcon(DEFAULT_PATH, "bg-blue-800", true);

// User Current Location Marker (Pulsing Pin)
export const UserLocationIcon = L.divIcon({
  html: `
    <div class="relative flex items-center justify-center w-8 h-8">
      <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-75"></span>
      <span class="relative inline-flex rounded-full h-4 w-4 bg-blue-600 border-2 border-white shadow-md"></span>
    </div>
  `,
  className: "custom-user-marker",
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  popupAnchor: [0, -16],
});

// Google Maps Walking Origin Pin (Blue circle with white walking pedestrian icon)
export const RouteOriginIcon = L.divIcon({
  html: `
    <div class="relative flex items-center justify-center w-8 h-8 rounded-full bg-blue-600 text-white border-2 border-white shadow-xl ring-2 ring-blue-400">
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="5" r="2"/>
        <path d="m9 20 3-6 3 6"/>
        <path d="m6 8 6 2 6-2"/>
        <path d="M12 10v4"/>
      </svg>
    </div>
  `,
  className: "google-origin-pin",
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  popupAnchor: [0, -16],
});

// Google Maps Walking Destination Pin (Red teardrop pin with dark inner circle)
export const RouteDestinationIcon = L.divIcon({
  html: `
    <div class="relative flex items-center justify-center w-8 h-10 -mt-2">
      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="40" viewBox="0 0 24 30" fill="none">
        <path d="M12 0C5.373 0 0 5.373 0 12c0 9 12 18 12 18s12-9 12-18c0-6.627-5.373-12-12-12z" fill="#ea4335" stroke="#ffffff" stroke-width="1.5"/>
        <circle cx="12" cy="11" r="4.5" fill="#7a1c14"/>
      </svg>
    </div>
  `,
  className: "google-dest-pin",
  iconSize: [32, 40],
  iconAnchor: [16, 40],
  popupAnchor: [0, -40],
});

export const getIconByType = (type: string, isSelected: boolean = false, locationId?: string) => {
  if (locationId === "main-auditorium") {
    return isSelected ? SelectedAuditoriumIcon : AuditoriumIcon;
  }
  if (isSelected) {
    switch (type) {
      case "administrative":
      case "building":
        return SelectedBuildingIcon;
      case "academic":
      case "room":
        return SelectedAcademicIcon;
      case "sports":
        return SelectedSportsIcon;
      case "amenity":
      case "point_of_interest":
        return SelectedSocialIcon;
      default:
        return SelectedDefaultIcon;
    }
  }

  switch (type) {
    case "administrative":
    case "building":
      return BuildingIcon;
    case "academic":
    case "room":
      return AcademicIcon;
    case "sports":
      return SportsIcon;
    case "amenity":
    case "point_of_interest":
      return SocialIcon;
    default:
      return DefaultIcon;
  }
};
