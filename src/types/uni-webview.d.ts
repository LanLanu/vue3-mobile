// src/types/uni-webview.d.ts
declare global {
  interface Window {
    uni?: {
      webView: {
        postMessage: (obj: Record<string, any>) => void;
        getEnv: (cb: (res: any) => void) => void;
      };
    };
  }
}
export {};
