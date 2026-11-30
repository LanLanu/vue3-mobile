<template>
  <div class="cinema-area">
    <!-- <h1>电影院</h1> -->
    <!-- <van-button @click="router.push('/cinema/123/film/233/3213124')"
      >详情</van-button
    > -->
    <div class="pdf-test-area">
      <van-button @click="handleViewPdf">预览有效PDF</van-button>
      <hr />
      <van-button @click="handleViewPdfError">在线预览PDF</van-button>
      <van-field
        v-model="onlineUrl"
        name="onlineUrl"
        label="PDF链接"
        placeholder="请输入有效的PDF地址链接"
      />
    </div>

    <!-- 底部弹出 -->
    <van-popup
      v-model:show="showTop"
      close-icon-position="top-left"
      position="bottom"
      :style="{ height: '100%', display: 'flex', flexDirection: 'column' }"
    >
      <div class="pdf-area">
        <PdfPreview :src="pdfUrl" @back="showTop = false" />
      </div>
    </van-popup>
  </div>
</template>
<script setup lang="ts">
import { showToast } from "vant";
import { ref } from "vue";
import { useRouter } from "vue-router";
const router = useRouter();
const onlineUrl = ref("");
const showTop = ref(false);
const pdfUrl = ref("");
const handleViewPdf = () => {
  pdfUrl.value = "https://bluecp.xyz/bigFiles/mergeFile/1/test.pdf";
  showTop.value = true;
};
const handleViewPdfError = () => {
  // pdfUrl.value = "./1.pdf";
  pdfUrl.value = onlineUrl.value;
  if (!pdfUrl.value) return showToast("请输入有效的地址链接");
  // pdfUrl.value = "https://bluecp.xyz/bigFiles/mergeFile/11/test.pdf";
  showTop.value = true;
};
</script>

<style scoped lang="scss">
.cinema-area {
  // padding: 16px;
  // height: 150%;
  ::v-deep(.vant-tabs__content) {
    flex: 1;
  }
}
.pdf-test-area {
  margin: 16px;
}
.pdf-area {
  height: 100%;
  display: flex;
  flex-direction: column;
}
</style>
