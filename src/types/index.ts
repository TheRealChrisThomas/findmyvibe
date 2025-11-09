export interface VibeAnalysis {
  vibe: string;
  description: string;
  locations: Location[];
}

export interface Location {
  name: string;
  type: string;
  description: string;
  latitude: number;
  longitude: number;
  address?: string;
}

export interface VibeRequest {
  input: string;
  location?: string;
}
