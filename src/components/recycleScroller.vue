<template>
  <div
    ref="container"
    class="recycle-scroller"
    :style="{
      '--item-height-px': itemSize + 'px',
    }"
    @scroll="onScroll"
  >
    <div
      class="recycle-scroller__wrapper"
      :style="{ height: totalHeight + 'px' }"
    >
      <div
        class="recycle-scroller_item"
        v-for="(item, index) in renderList"
        :key="item[keyField]"
        :style="{
          transform: `translateY(${(startIndex + index) * realItemHeight}px)`,
        }"
      >
        <slot :item="item" />
      </div>
    </div>
  </div>
</template>

<script setup>
import {
  computed,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  nextTick,
} from "vue";
const props = defineProps({
  items: {
    type: Array,
    default: () => [],
  },
  // 仅作为兜底默认高度，不再作为主计算值
  itemSize: {
    type: Number,
    default: 100,
  },
  keyField: {
    type: String,
    default: "id",
  },
  buffer: {
    type: Number,
    default: 4,
  },
});

const container = ref(null);
const startIndex = ref(0);
const realItemHeight = ref(props.itemSize); // 初始兜底
const visibleCount = ref(0);

// 【核心：采集真实DOM渲染高度】
const getRealItemHeight = async () => {
  await nextTick();
  if (!container.value) return;
  const sampleDom = container.value.querySelector(".recycle-scroller_item");
  if (sampleDom && sampleDom.clientHeight > 0) {
    realItemHeight.value = sampleDom.clientHeight;
  } else {
    // tab未激活、display:none拿不到高度，使用兜底
    realItemHeight.value = props.itemSize;
  }
  calcVisibleCount();
};

const calcVisibleCount = () => {
  if (!container.value) return;
  const viewHeight = container.value.clientHeight;
  visibleCount.value = Math.ceil(viewHeight / realItemHeight.value);
};

const renderList = computed(() => {
  const endIndex = Math.min(
    startIndex.value + visibleCount.value + props.buffer,
    props.items.length,
  );
  return props.items.slice(startIndex.value, endIndex);
});

const totalHeight = computed(() => {
  return props.items.length * realItemHeight.value;
});

let rafId = null;
const onScroll = () => {
  // RAF 帧节流，不用防抖，防止白屏
  if (rafId) cancelAnimationFrame(rafId);
  rafId = requestAnimationFrame(() => {
    const scrollTop = container.value.scrollTop;
    const currentStart = Math.floor(scrollTop / realItemHeight.value);
    if (currentStart === startIndex.value) return;
    startIndex.value = currentStart;
  });
};

// 数据变化，重新采集高度
watch(
  () => props.items,
  () => {
    startIndex.value = 0;
    getRealItemHeight();
  },
  { deep: true },
);

watch(
  () => props.itemSize,
  () => {
    getRealItemHeight();
  },
);

let resizeObserver = null;
onMounted(() => {
  getRealItemHeight();
  resizeObserver = new ResizeObserver(() => {
    getRealItemHeight();
  });
  if (container.value) {
    resizeObserver.observe(container.value);
  }
});

onBeforeUnmount(() => {
  if (rafId) cancelAnimationFrame(rafId);
  if (resizeObserver) {
    resizeObserver.disconnect();
    resizeObserver = null;
  }
});
</script>

<style scoped lang="scss">
.recycle-scroller {
  width: 100%;
  height: 100%;
  position: relative;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  -ms-overflow-style: none;
  &::-webkit-scrollbar {
    display: none;
  }
}
.recycle-scroller__wrapper {
  width: 100%;
  position: relative;
}
.recycle-scroller_item {
  width: 100%;
  height: var(--item-height-px);
  position: absolute;
  top: 0;
  left: 0;
  box-sizing: border-box;
}
</style>
