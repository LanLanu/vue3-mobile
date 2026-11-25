import { ref } from "vue";

type PendingCallback = {
  resolve: (data: any) => void;
  reject: (reason: RejectReason) => void;
  timer: ReturnType<typeof setTimeout>;
  retryCount: number;
  maxRetry: number;
  retryable: boolean;
  type: string;
  payload: any;
};

type RejectReason =
  | { code: "timeout"; type: string }
  | { code: "biz_error"; type: string; message?: string }
  | { code: "channel_not_ready"; type: string }
  | { code: "max_retry_exceeded"; type: string };

const pendingMap = new Map<string, PendingCallback>();

export const channelAlive = ref(false);

const genId = () =>
  `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

const PING_TIMEOUT_MS = 5000;
const DEFAULT_CALL_TIMEOUT_MS = 10000;

/**
 * H5 暴露给 App 的通用消息入口（替代 receiveAppData）
 * App 执行完通过 evalJS 调用此函数，按 id 路由到 pendingMap
 */
window.onAppMessage = (msg: {
  id?: string;
  type: string;
  status?: "ok" | "error";
  data?: any;
  message?: string;
}) => {
  console.log("[H5] onAppMessage", msg);

  // 心跳 / 探活消息
  if (msg.type === "__pong") {
    channelAlive.value = true;
    return;
  }

  if (!msg.id) return;

  const cb = pendingMap.get(msg.id);
  if (!cb) {
    // 重复消息 / 已清理，忽略
    console.warn("[H5] duplicate or stale response", msg.id);
    return;
  }

  pendingMap.delete(msg.id);
  clearTimeout(cb.timer);

  if (msg.status === "ok") {
    cb.resolve(msg.data);
  } else {
    // 业务失败：可重试则重试，否则 reject
    if (cb.retryable && cb.retryCount < cb.maxRetry) {
      cb.retryCount++;
      const newId = genId();
      console.log(
        `[H5] biz_error, retry ${cb.retryCount}/${cb.maxRetry} for type=${cb.type}`
      );
      scheduleSend(newId, cb.type, cb.payload, cb, cb.retryCount, cb.maxRetry, cb.retryable);
      return;
    }
    cb.reject({ code: "biz_error", type: cb.type, message: msg.message });
  }
};

/** 内部：将新 id 写入 map，发送 postMessage */
function scheduleSend(
  newId: string,
  type: string,
  payload: any,
  cb: PendingCallback,
  retryCount: number,
  maxRetry: number,
  retryable: boolean
) {
  pendingMap.set(newId, { ...cb, retryCount, maxRetry, retryable });
  const ok = postToApp({ id: newId, type, payload });
  if (!ok) {
    pendingMap.delete(newId);
    clearTimeout(cb.timer);
    cb.reject({ code: "channel_not_ready", type });
  }
}

function postToApp(msg: Record<string, any>): boolean {
  const uniObj = (window as any).uni;
  if (uniObj?.webView?.postMessage) {
    uniObj.webView.postMessage({ data: msg });
    return true;
  }
  return false;
}

/** 探活：判断通道是否可用，弱网下可调用 */
export function pingApp(): Promise<void> {
  return new Promise((resolve, reject) => {
    const id = genId();
    const timer = setTimeout(() => {
      pendingMap.delete(id);
      channelAlive.value = false;
      reject({ code: "timeout", type: "__ping" });
    }, PING_TIMEOUT_MS);

    pendingMap.set(id, {
      resolve: () => {
        clearTimeout(timer);
        pendingMap.delete(id);
        channelAlive.value = true;
        resolve();
      },
      reject: (reason) => {
        clearTimeout(timer);
        pendingMap.delete(id);
        reject(reason);
      },
      timer,
      retryCount: 0,
      maxRetry: 0,
      retryable: false,
      type: "__ping",
      payload: {},
    });

    const ok = postToApp({ id, type: "__ping", payload: {} });
    if (!ok) {
      clearTimeout(timer);
      pendingMap.delete(id);
      channelAlive.value = false;
      reject({ code: "channel_not_ready", type: "__ping" });
    }
  });
}

/**
 * H5 调用 App 能力：封装 postMessage + Promise + 超时 + 重试
 * @param type    App 侧注册的消息类型，例如 "getToken"、"scanQRCode"
 * @param payload 业务数据
 * @param options timeout / maxRetry / retryable
 */
export function callApp(
  type: string,
  payload: Record<string, any> = {},
  options: {
    timeout?: number;
    maxRetry?: number;
    retryable?: boolean;
  } = {}
): Promise<any> {
  const {
    timeout = DEFAULT_CALL_TIMEOUT_MS,
    maxRetry = 2,
    retryable = false,
  } = options;

  return new Promise((resolve, reject) => {
    const id = genId();
    const timer = setTimeout(() => {
      const cb = pendingMap.get(id);
      if (!cb) return;
      pendingMap.delete(id);
      clearTimeout(timer);
      // 超时后自动重试（可重试场景）
      if (cb.retryable && cb.retryCount < cb.maxRetry) {
        cb.retryCount++;
        const newId = genId();
        console.log(
          `[H5] timeout, retry ${cb.retryCount}/${cb.maxRetry} for type=${cb.type}`
        );
        scheduleSend(
          newId,
          cb.type,
          cb.payload,
          { ...cb, retryCount: cb.retryCount - 1 },
          cb.retryCount,
          cb.maxRetry,
          cb.retryable
        );
        return;
      }
      reject({ code: "timeout", type });
    }, timeout);

    pendingMap.set(id, {
      resolve,
      reject,
      timer,
      retryCount: 0,
      maxRetry,
      retryable,
      type,
      payload,
    });

    const ok = postToApp({ id, type, payload });
    if (!ok) {
      clearTimeout(timer);
      pendingMap.delete(id);
      reject({ code: "channel_not_ready", type });
    }
  });
}

/** 组件卸载 / 页面销毁时调用，清理未完成的 pending */
export function clearAllPending(reason = "cleanup") {
  for (const [id, cb] of pendingMap.entries()) {
    clearTimeout(cb.timer);
    cb.reject({ code: "channel_not_ready", type: cb.type });
  }
  pendingMap.clear();
}
