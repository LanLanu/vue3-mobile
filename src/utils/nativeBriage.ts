import { showToast } from "vant";

const callbackMap = new Map();
let callbackIdPrefix = 0;
// 超时时间 毫秒
const CALLBACK_TIMEOUT = 10000;
// H5里面的 callNative 改造版（替换你原来的 try 块内部）
// @ts-ignore
export function callNative(type, method, params = {}) {
  return new Promise((resolve, reject) => {
    if (!window.uni) {
      console.warn("[NativeBridge] 当前不在uni-app web-view环境");
      reject(new Error("不在uni-app web-view环境"));
      return;
    }
    const callbackId = `cb_${method}_${Date.now()}_${++callbackIdPrefix}`;
    const timer = setTimeout(() => {
      if (callbackMap.has(callbackId)) {
        console.warn(`[NativeBridge]${method} 调用超时(${CALLBACK_TIMEOUT}ms)`);
        callbackMap.delete(callbackId);
        showToast(`${method} 调用超时`);
        reject(new Error(`${method} 调用超时`));
      }
    }, CALLBACK_TIMEOUT);
    callbackMap.set(callbackId, {
      type,
      method,
      resolve,
      reject,
      timer,
    });
    console.log(
      `[NativeBridge]调用原生方法4 ${method}`,
      params,
      "callbackId:",
      callbackId,
    );
    try {
      // ✅ 【改动点】不再调用YETJSCallNative，改用 postMessage 发给uni-app web-view
      const data = {
        type,
        method,
        params,
        callbackId,
      };
      console.log(">>>>>data", data);
      // @ts-ignore
      // window.uni.postMessage([data]);
      uni.webView.postMessage({ data });
    } catch (err) {
      clearTimeout(timer);
      callbackMap.delete(callbackId);
      reject(err);
    }
  });
}

// H5保留这个全局分发函数，和之前一样不变！
// @ts-ignore
window.nativeCallbackDispatch = function (
  callbackId: string,
  data: any,
  isSuccess: boolean,
) {
  console.log(">>>>>收到APP参数callbackId", callbackId);
  console.log(">>>>>收到APP参数data", data);
  console.log(">>>>>收到APP参数isSuccess", isSuccess);
  const item = callbackMap.get(callbackId);
  if (!item) return;
  clearTimeout(item.timer);
  callbackMap.delete(callbackId);
  if (isSuccess) item.resolve(data);
  else item.reject(new Error(data?.msg || "原生调用失败"));
};

// // H5页面加载完成后，主动通知uni-app：h5Ready
// @ts-ignore
uni.webView.postMessage({ data: { type: "h5Ready" } });
