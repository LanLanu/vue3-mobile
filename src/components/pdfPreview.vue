<template>
  <div class="pdf-preview" :class="{ 'pdf-preview--flow': flow }">
    <!-- 头部 -->
    <div class="pdf-preview__header" v-if="showHeader">
      <van-icon name="arrow-left" size="18" @click="emit('back')" />
      <div class="pdf-preview__title" :title="displayName">
        {{ displayName }}
      </div>
      <div class="pdf-preview__page-indicator">
        <span v-if="totalPageCount > 0">{{ totalPageCount }} 页</span>
        <span v-else></span>
      </div>
    </div>

    <!-- 错误视图 -->
    <div v-if="errorMsg" class="pdf-preview__state">
      <van-icon name="warning-o" size="48" color="#ee0a24" />
      <p class="pdf-preview__state-text">{{ errorMsg }}</p>
      <van-button size="small" type="primary" plain round @click="reload">
        重新加载
      </van-button>
    </div>

    <!-- 密码视图 -->
    <div v-else-if="passwordRequired" class="pdf-preview__state">
      <van-icon name="lock" size="48" color="#ff976a" />
      <p class="pdf-preview__state-text">
        {{ wrongPassword ? "密码错误,请重新输入" : "该 PDF 需要密码" }}
      </p>
      <van-field
        v-model="passwordInput"
        type="password"
        placeholder="请输入 PDF 密码"
        clearable
        @keyup.enter="submitPassword"
      />
      <div class="pdf-preview__password-actions">
        <van-button size="small" plain round @click="cancelPassword">
          取消
        </van-button>
        <van-button size="small" type="primary" round @click="submitPassword">
          确定
        </van-button>
      </div>
    </div>

    <!-- 渲染区 -->
    <div v-else class="pdf-preview__stage">
      <!-- 手势捕获层：只抓捏合，不参与滚动 -->
      <div
        class="gesture-layer"
        v-show="doc"
        @touchstart="onTouchStart"
        @touchmove="onTouchMove"
        @touchend="onTouchEnd"
        @touchcancel="onTouchEnd"
        @dblclick="onDoubleTap"
      >
        <!-- 原生滚动容器，无touch事件 -->
        <div ref="bodyRef" class="pdf-preview__body">
          <VuePdfEmbed
            ref="embedRef"
            :source="source"
            :width="embedWidth"
            :rotation="rotation"
            :page="pageLimit"
            :text-layer="false"
            :annotation-layer="false"
            @loaded="onLoaded"
            @progress="onProgress"
            @loading-failed="onLoadingFailed"
            @password-requested="onPasswordRequested"
            @rendering-failed="onRenderingFailed"
          />
        </div>
      </div>

      <!-- 悬浮缩放组 -->
      <div class="pdf-preview__zoom-float" v-if="zoomable && doc">
        <van-icon name="plus" size="18" @click="zoomIn" />
        <span class="pdf-preview__zoom-float-val" @click="zoomReset">
          {{ Math.round(scale * 100) }}%
        </span>
        <van-icon name="minus" size="18" @click="zoomOut" />
      </div>

      <!-- 加载视图 -->
      <div class="pdf-preview__state" v-show="!doc">
        <van-loading color="#1989fa" size="36" />
        <p class="pdf-preview__state-text">
          <template v-if="fetchProgress !== null">
            下载中 {{ fetchProgress }}%
          </template>
          <template v-else>解析中…</template>
        </p>
        <van-progress
          v-if="fetchProgress !== null"
          :percentage="fetchProgress"
          :show-pie="false"
          color="#1989fa"
        />
        <div v-if="fetchedBytes > 0" class="pdf-preview__state-sub">
          {{ formatBytes(fetchedBytes) }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
/*
 * PdfPreview 组件整体逻辑说明：
 *
 * 1. 数据来源：外部传 src（一个 URL）。组件内部用 fetch 把整个 PDF 下载成
 *    Uint8Array，再交给 vue-pdf-embed 去渲染。这样能拿到"下载进度"，
 *    而不是等 PDF.js 自己去请求（那样拿不到字节级进度）。
 *
 * 2. 渲染容器分两层（这是最容易迷惑的地方）：
 *    - 外层 .gesture-layer：负责捕获"双指捏合"手势做缩放。
 *    - 内层 .pdf-preview__body：真正的原生滚动容器（overflow:auto），
 *      负责"单指滚动"。
 *    为什么要分两层？因为 touchmove 一旦被外层 preventDefault 阻止，
 *    单指滚动就会失效。所以策略是：只有"双指"（pinch）时外层才拦截
 *    touchmove 并缩放；单指时完全不处理，事件自然落到内层做原生滚动。
 *
 * 3. 缩放方式：不直接缩放 canvas，而是把 vue-pdf-embed 的 width 撑大/缩小
 *    （embedWidth = 容器宽度 * scale）。scale 越大 PDF 越宽，可横向滚动。
 *
 * 4. 密码流：PDF.js 遇到加密文档会触发两种路径 —— onLoadingFailed 抛出
 *    含 password 的错误，或通过 onPasswordRequested 拿到 callback。两条路
 *    最终都弹出密码输入框，输入后调用 callback 重新解析。
 */
import {
  ref,
  computed,
  watch,
  onMounted,
  onBeforeUnmount,
  nextTick,
} from "vue";
import { showToast } from "vant";
import VuePdfEmbed from "vue-pdf-embed";

type PasswordRequestParams = {
  callback: (password: string) => void;
  isWrongPassword: boolean;
};
type PdfSource = { data: Uint8Array; password?: string } | null;

const props = defineProps({
  src: { type: String, required: true },
  fileName: { type: String, default: "" },
  initialScale: { type: Number, default: 1 },
  minScale: { type: Number, default: 0.5 },
  maxScale: { type: Number, default: 3 },
  zoomable: { type: Boolean, default: true },
  showDownload: { type: Boolean, default: true },
  showHeader: { type: Boolean, default: true },
  loadTimeout: { type: Number, default: 60000 },
  maxRenderPages: { type: Number, default: 200 },
  withCredentials: { type: Boolean, default: false },
  rotation: { type: Number, default: 0 },
  flow: { type: Boolean, default: false },
});
const pdfUrl = ref("");
// src 变化（首次 immediate 也会触发）→ 记下 URL 并整体重新加载
watch(
  () => props.src,
  async (val) => {
    console.log(val);

    pdfUrl.value = val;
    await nextTick();
    reload();
  },
  { immediate: true },
);
const emit = defineEmits(["back", "ready", "error", "scaleChange", "download"]);
const embedRef = ref<any>(null);
// 真正交给 vue-pdf-embed 的数据源。null = 还没下载完 / 出错 / 重新加载中
const source = ref<PdfSource>(null);
// embedRef.doc 就是 PDF.js 解析出来的文档对象。
// 用它做 "PDF 已就绪" 的判据：doc 存在就渲染 PDF，否则显示 loading。
const doc = computed(() => embedRef.value?.doc ?? null);
const totalPageCount = ref(0);
// pageLimit：页数超过 maxRenderPages 时，只渲染前 N 页（避免大文档卡死）。
// 传 [1..N] 给 vue-pdf-embed 的 page 属性即可限制渲染范围。
const pageLimit = ref<number[] | undefined>(undefined);
// 下载进度 0-100；null 表示 "还在解析 / 没开始下载"
const fetchProgress = ref<number | null>(null);
const fetchedBytes = ref(0);
const errorMsg = ref("");
// 密码相关的三个状态
const passwordRequired = ref(false); // 是否弹出密码框
const wrongPassword = ref(false); // 上一次输错，提示语不同
const passwordInput = ref("");
// PDF.js 在需要密码时会把 "解密回调" 交给我们。存起来，
// 用户输完密码后调用它，把密码喂回去继续解析。
const passwordCallback = ref<((pwd: string) => void) | null>(null);

// 当前缩放倍数。初始值夹在 [minScale, maxScale] 内
const scale = ref(clamp(props.initialScale, props.minScale, props.maxScale));
const bodyRef = ref<HTMLElement | null>(null);
// 容器实际宽度（用 ResizeObserver 监听），是计算 embedWidth 的基准
const bodyWidth = ref(0);

// 双指捏合手势的中间状态：记录起手时的距离和倍数，
// 移动时用 当前距离/起手距离 的比例去换算新倍数。
const pinch = ref({
  isPinching: false,
  startDist: 0,
  startScale: 1,
});
// 双击检测：记录上一次单点的位置和时间，
// 300ms 内、位移 <40px 的第二次点 = 双击（放大/还原）
const tap = ref({
  x: 0,
  y: 0,
  time: 0,
});

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

const displayName = computed(() => {
  if (props.fileName) return props.fileName;
  try {
    const url = new URL(pdfUrl.value);
    const seg = url.pathname.split("/");
    return decodeURIComponent(seg[seg.length - 1]) || "document.pdf";
  } catch {
    return "document.pdf";
  }
});

// PDF 实际渲染宽度 = 容器宽度 × scale。
// 容器宽度拿不到时（首帧）退化成 375（iPhone 常见宽度）。
// scale=1 时铺满容器；scale=2 时宽度翻倍，容器内横向滚动。
const embedWidth = computed(() => {
  const base = bodyWidth.value || 375;
  return Math.round(base * scale.value);
});

// 统一的缩放入口：先夹在 [min, max] 内、保留两位小数，
// 值没变就不更新（避免无意义的重渲染和 emit）。
function setScale(v: number) {
  const next = clamp(Math.round(v * 100) / 100, props.minScale, props.maxScale);
  if (next === scale.value) return;
  scale.value = next;
  emit("scaleChange", next);
}
// 悬浮按钮的三档操作：+0.25 / -0.25 / 还原到初始倍数
const zoomIn = () => setScale(scale.value + 0.25);
const zoomOut = () => setScale(scale.value - 0.25);
const zoomReset = () => setScale(props.initialScale);

function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

// 重新加载 = 把所有状态复位（进度、错误、密码、缩放、页码），再重新下载。
// "重新加载"按钮和 src 变化时都会走这里。
async function reload() {
  errorMsg.value = "";
  passwordRequired.value = false;
  wrongPassword.value = false;
  source.value = null;
  fetchProgress.value = null;
  fetchedBytes.value = 0;
  totalPageCount.value = 0;
  pageLimit.value = undefined;
  scale.value = clamp(props.initialScale, props.minScale, props.maxScale);
  await loadPdf();
}

/**
 * 下载 PDF 到内存。
 *
 * 为什么不直接 `fetch(url).blob()` 一把梭？
 * 因为 blob() 要等整个文件下完才返回，中间没有任何进度可报。
 * 而这里要展示"已下载 xx%"的进度条，所以必须"边下边读"：
 * fetch 的响应体是一个流（ReadableStream），数据是"到达一块、读一块"，
 * 每读一块就更新一次进度，最后一块读完再拼成完整文件。
 *
 * 整体流程：
 *   fetch 拿响应头 → 循环读流得到 N 个小块 → 拼成一个大 Uint8Array
 *   → 塞进 source → vue-pdf-embed 拿到数据后自动开始解析
 */
async function loadPdf() {
  try {
    /**
     * ① 发起请求，拿到"响应壳"
     *
     * fetch 返回的 Promise 在【响应头到达时】就 resolve 了，
     * 此时正文（PDF 字节流）可能一个字节都还没下完。
     * 正文藏在 res.body 里，类型是 ReadableStream —— 一个"水龙头"，
     * 数据按网络到达的顺序源源不断流出，我们决定什么时候放多少。
     */
    const res = await fetch(pdfUrl.value, {
      // 默认 same-origin；需要带 cookie 时外部传 withCredentials=true
      credentials: props.withCredentials ? "include" : "same-origin",
    });
    // res.ok 是 status 200~299 的便捷判断。
    // 注意：fetch 遇到 404/500 并不会 throw！必须手动检查。
    if (!res.ok) throw new Error(`请求失败 ${res.status}`);

    /**
     * ② 打开流水龙头
     *
     * res.body.getReader() 拿到"读取器"，它是流上唯一合法的消费方。
     * （一个 ReadableStream 同时只允许一个 reader，防止两个人抢着读。）
     * 用 ?. 兜底：理论上某些环境 res.body 可能为 null。
     */
    const reader = res.body?.getReader();

    /**
     * ③ 提前从响应头里拿到文件大小
     *
     * Content-Length 是服务端声明的"总共多少个字节"。
     * 有了它才能算百分比：进度 = 已收字节 / 总字节。
     * 有些接口（如分块传输 Transfer-Encoding: chunked）不带这个头，
     * Number(null)=0，此时进度条显示不了百分比，但不影响下载本身。
     */
    const contentLength = Number(res.headers.get("content-length")) || 0;

    // ④ 循环读流：一块一块地接水
    const chunks: Uint8Array[] = []; // 先攒着所有小块，最后再拼
    let received = 0; // 已收到的字节总数（用来算进度和分配最终大数组）

    while (reader) {
      /**
       * reader.read() 返回 { done, value }：
       * - value: 一块二进制数据（Uint8Array，大小不定，浏览器自己分片）
       * - done:  true 表示流已结束，没有更多数据
       *
       * 每次 read 都要 await：如果当前缓冲里没有数据了，
       * 它会挂起等网络送来下一块——所以循环期间页面不卡死，
       * 且每次循环结束 Vue 都能刷新一次进度 UI。
       */
      const { done, value } = await reader.read();
      if (done) break; // 流读完，出循环

      chunks.push(value); // 小块存档
      console.log(">>>>>value.length", value.length);
      received += value.length; // 累计字节数
      fetchedBytes.value = received; // 显示"已下载 1.2 MB"

      if (contentLength) {
        // 有总大小才能算百分比；Math.round 让进度条整数跳动
        fetchProgress.value = Math.round((received / contentLength) * 100);
      }
    }

    /**
     * ⑤ 把零散小块焊接成完整文件
     *
     * 流读出来的是 N 个大小不一的 Uint8Array（比如 4 块各 64KB，
     * 最后一块只有几 KB），但 PDF.js 要一份连续的完整字节数组。
     * 拼接原理：
     *   1. 按累计字节数 received 开一块"成品"大内存
     *   2. 用 offset 做游标，逐块拷进去：all.set(小块, 当前游标)
     *   3. 游标后移 小块.length，继续放下一块
     * 类比：把几个小信封里的钱一张张按顺序摆进一个大抽屉。
     *
     * （也可以边读边动态扩容，但 set 到预分配好的大数组更简单可靠，
     *  因为 ③ 已经知道总长度；就算 contentLength 不准也没关系，
     *  received 是按实际收到的累加值。）
     */
    const all = new Uint8Array(received);
    let offset = 0;
    for (const c of chunks) {
      all.set(c, offset); // 把 c 拷进 all 的第 offset 个字节起
      offset += c.length; // 游标往后挪
    }

    // ⑥ 交给组件。vue-pdf-embed 内部 watch source 变化，
    //    收到 Uint8Array 就用 PDF.js 解析成 PDFDocument，
    //    解析成功触发 onLoaded，需要密码则走密码流程。
    //    注意 reload() 会先把 source 置 null，所以改数据等于"重新触发"。
    source.value = { data: all };
  } catch (err: any) {
    // 任何一步炸了（网络断、CORS、HTTP 错误码……）都走这里：
    // 展示错误视图，让外部能感知到
    const msg = err.message || "网络读取失败";
    errorMsg.value = msg;
    emit("error", msg);
  }
}

// PDF.js 解析成功后的回调：记录总页数，
// 页数过多时用 pageLimit 限制只渲染前 N 页
function onLoaded(d: any) {
  totalPageCount.value = d.numPages;
  if (d.numPages > props.maxRenderPages) {
    pageLimit.value = Array.from(
      { length: props.maxRenderPages },
      (_, i) => i + 1,
    );
    showToast(`页数较多，仅渲染前${props.maxRenderPages}页`);
  } else {
    pageLimit.value = undefined;
  }
  emit("ready", d);
}

// PDF.js 自带的 fetch 进度事件（备用）：
// 我们这里是先把整份文件下到内存再交给组件解析，
// 所以下载进度主要靠 loadPdf 里的 fetchProgress 驱动，
// 这个事件兜底更新（解析阶段的进度）。
function onProgress(p: { loaded: number; total: number }) {
  if (p.total > 0) {
    fetchProgress.value = Math.round((p.loaded / p.total) * 100);
  }
}

// 解析失败。注意区分两类：
// - 加密文档：错误信息里带 "password"，不弹错误，转去要密码
// - 其它错误：直接显示错误视图
function onLoadingFailed(err: Error) {
  if (/password/i.test(err.message)) {
    passwordRequired.value = true;
    wrongPassword.value = false;
    return;
  }
  errorMsg.value = err.message || "PDF解析失败";
  emit("error", err.message);
}

// PDF.js 主动请求密码的路径（比 onLoadingFailed 更"正规"的加密处理）：
// 它把 callback 交给我们，密码对错都会通过 isWrongPassword 反馈。
// 存下 callback，等用户在输入框输完再调它。
function onPasswordRequested(p: PasswordRequestParams) {
  passwordRequired.value = true;
  wrongPassword.value = p.isWrongPassword;
  passwordCallback.value = p.callback;
}

// 渲染某页失败（个别页损坏等），只告警不中断整体
function onRenderingFailed(err: Error) {
  console.warn("pdf render fail", err);
}

// 提交密码：把输入喂给 PDF.js 的 callback，它会用新密码重新解析。
// 回调调用后清空引用，避免重复提交。
async function submitPassword() {
  if (!passwordCallback.value) return;
  passwordCallback.value(passwordInput.value);
  passwordInput.value = "";
  passwordCallback.value = null;
  passwordRequired.value = false;
}
// 取消：关掉密码框并显示"已取消"的错误态（可点重新加载）
function cancelPassword() {
  passwordInput.value = "";
  passwordCallback.value = null;
  passwordRequired.value = false;
  errorMsg.value = "已取消密码输入";
}

function download() {
  emit("download");
}

// 两指之间的欧氏距离。捏合缩放的核心：
// 两指距离变大 = 放大，变小 = 缩小。
function getTouchDistance(touches: TouchList) {
  const dx = touches[0].clientX - touches[1].clientX;
  const dy = touches[0].clientY - touches[1].clientY;
  return Math.sqrt(dx * dx + dy * dy);
}

// 手势捕获层的起点处理。
// 关键设计：这一层放在滚动容器外面，但只对"双指"做文章。
// 双指：记下起手时的指距和当前倍数，进入 pinch 状态。
// 单指：只用来做双击检测，不 preventDefault —— 让事件继续，
//        由下层 .pdf-preview__body 完成原生滚动。
function onTouchStart(e: TouchEvent) {
  if (e.touches.length === 2) {
    if (!props.zoomable) return;
    pinch.value.isPinching = true;
    pinch.value.startDist = getTouchDistance(e.touches);
    pinch.value.startScale = scale.value;
    return;
  }
  if (e.touches.length === 1) {
    const t = e.touches[0];
    const now = Date.now();
    // 与上一次单点的时间、位置对比，判定双击 → 1x 与 1.8x 之间切换
    if (
      props.zoomable &&
      now - tap.value.time < 300 &&
      Math.abs(t.clientX - tap.value.x) < 40 &&
      Math.abs(t.clientY - tap.value.y) < 40
    ) {
      setScale(scale.value === 1 ? 1.8 : 1);
      tap.value.time = 0; // 重置，防止连续触发
    } else {
      // 记录这次单点，供下一次判断
      tap.value.x = t.clientX;
      tap.value.y = t.clientY;
      tap.value.time = now;
    }
  }
}

// 手势捕获层的移动处理。
// 只有双指在动（pinch）才 preventDefault + 计算新倍数：
//   新倍数 = 起手倍数 × (当前指距 / 起手指距)
// 单指移动到这里时 pinch.isPinching 为 false，什么都不做，
// 浏览器自然把滚动交给下层原生容器 —— 这就是"缩放和滚动不冲突"的秘密。
function onTouchMove(e: TouchEvent) {
  if (pinch.value.isPinching && e.touches.length === 2) {
    e.preventDefault();
    if (!props.zoomable) return;
    const dist = getTouchDistance(e.touches);
    const ratio = pinch.value.startDist > 0 ? dist / pinch.value.startDist : 1;
    setScale(pinch.value.startScale * ratio);
  }
  // 单指：不阻止，交给下层原生滚动
}

// 手指离开 / 触摸被系统打断，都结束 pinch 状态
function onTouchEnd() {
  pinch.value.isPinching = false;
}

// 桌面端双击（鼠标）兜底，逻辑与触屏双击一致
function onDoubleTap() {
  if (!props.zoomable) return;
  setScale(scale.value === 1 ? 1.8 : 1);
}

// 监听容器尺寸变化（旋转屏幕、窗口拉伸），实时更新 bodyWidth，
// 进而让 embedWidth（PDF 渲染宽度）跟着变。
// 注意：此时 bodyRef 可能还没挂载出来（watch immediate 先触发过 reload），
// 所以首次加载时 embedWidth 走 375 兜底，容器就绪后再自动校正。
let resizeObserver: ResizeObserver | null = null;
onMounted(() => {
  resizeObserver = new ResizeObserver((list) => {
    for (const item of list) {
      bodyWidth.value = item.contentRect.width;
      console.log(22);
    }
  });
  if (bodyRef.value) resizeObserver.observe(bodyRef.value);
  loadPdf();
});
onBeforeUnmount(() => {
  // 组件销毁时断开 observer，避免内存泄漏
  resizeObserver?.disconnect();
});
</script>

<style scoped lang="scss">
.pdf-preview {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  background: #f5f6f8;
  position: relative;

  &__header {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 70px;
    padding: 0 16px;
    background: #fff;
    border-bottom: 1px solid #ebedf0;
  }
  &__title {
    font-size: 28px;
    font-weight: 600;
    color: #323233;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 60%;
  }
  &__page-indicator {
    font-size: 22px;
    color: #969799;
    font-variant-numeric: tabular-nums;
  }
  &__stage {
    flex: 1;
    min-height: 0; /* 关键，flex收缩 */
  }

  .gesture-layer {
    width: 100%;
    height: 100%;
    position: relative;
    .pdf-preview__body {
      width: 100%;
      height: 100%;
    }
  }

  &__body {
    overflow: auto;
    -webkit-overflow-scrolling: touch;
    overscroll-behavior: contain;
    touch-action: pan-x pan-y;
    :deep(.vue-pdf-embed) {
      display: block;
    }
  }
  &.pdf-preview--flow {
    height: 50px;
    min-height: 100%;
    .pdf-preview__header {
      position: sticky;
      top: 0;
      z-index: 10;
    }
    .pdf-preview__state {
      min-height: 50vh;
    }
  }

  &__state {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
    padding: 24px;
  }
  &__state-text {
    font-size: 14px;
    color: #646566;
    text-align: center;
    max-width: 280px;
    line-height: 1.5;
  }
  &__state-sub {
    font-size: 12px;
    color: #969799;
  }
  &__password-actions {
    display: flex;
    gap: 12px;
    margin-top: 4px;
  }

  &__zoom-float {
    position: fixed;
    right: 16px;
    bottom: calc(24px + env(safe-area-inset-bottom));
    z-index: 20;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 12px;
    background: rgba(255, 255, 255, 0.92);
    border-radius: 22px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.16);
    :deep(.van-icon) {
      color: #323233;
      cursor: pointer;
    }
  }
  &__zoom-float-val {
    min-width: 44px;
    text-align: center;
    font-size: 13px;
    color: #323233;
    font-variant-numeric: tabular-nums;
    user-select: none;
    cursor: pointer;
  }
}
</style>
