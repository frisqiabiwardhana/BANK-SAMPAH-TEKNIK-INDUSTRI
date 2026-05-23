/**
 * Type declarations for SPK Bank Sampah Purwosari
 */

export interface Criteria {
  id: string; // C1, C2, etc.
  name: string;
  type: 'benefit' | 'cost';
  initialWeight: number; // weight in percentage
  currentWeight: number; // real-time weight in percentage
  description: string;
}

export interface Alternative {
  id: string; // A1, A2, etc.
  name: string;
  scores: Record<string, number>; // value from 1 to 5
  description: string;
  latitude: number; // percentage coordinate on visual map (y)
  longitude: number; // percentage coordinate on visual map (x)
  imageUrl: string;
}

export interface HistoricRecord {
  id: string;
  month: string;
  scenario: string;
  bestLoc: string;
  icon: string;
  scores: Record<string, number>;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning';
}

export interface ScaleItem {
  value: number;
  label: string;
  desc: string;
}
