// src/types/uni-webview.d.ts
declare global {
  interface Window {
    uni?: {
      webView: {
        postMessage: (obj: Record<string, any>) => void;
        getEnv: (cb: (res: any) => void) => void;
      };
    };
    /**
     * H5 暴露给 App 的消息入口(由 app-bridge 赋值),App 经 evalJS 调用,
     * 按 id 路由到 pendingMap。见 src/utils/app-bridge.ts
     */
    onAppMessage?: (msg: {
      id?: string;
      type: string;
      status?: "ok" | "error";
      data?: any;
      message?: string;
    }) => void;

    nativeCallbackDispatch?: (
      callbackId?: string,
      isSuccess?: boolean,
      data?: any,
    ) => void;
  }
}
export {};
