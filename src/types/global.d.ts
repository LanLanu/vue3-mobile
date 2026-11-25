// src/types/global.d.ts
declare global {
  interface Window {
    receiveAppData?: (payload: any) => void;
    uni?: (payload: any) => void;
  }
}
export {};
