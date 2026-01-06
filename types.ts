export interface CareInstructions {
  water: string;
  sunlight: string;
  soil: string;
  hardinessZone: string;
  tips: string[];
}

export interface PlantIdentification {
  id?: string;
  name: string;
  scientificName: string;
  pronunciation: string;
  description: string;
  care: CareInstructions;
  imageData?: string;
  dateIdentified?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  isError?: boolean;
}

export enum AppView {
  IDENTIFY = 'IDENTIFY',
  CHAT = 'CHAT',
  MY_GARDEN = 'MY_GARDEN',
}
