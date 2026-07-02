<template>
  <div class="city-arae">
    <van-nav-bar
      :title="'当前城市' + title"
      left-text="返回"
      left-arrow
      @click-left="onClickLeft"
    />
    <van-search v-model="keywords" placeholder="请输入搜索关键词" />
    <div class="city-body">
      <van-index-bar :index-list="indexList">
        <van-index-anchor index="1">标题1</van-index-anchor>
        <van-cell title="文本" />
        <van-cell title="文本" />
        <van-cell title="文本" />

        <van-index-anchor index="2">标题2</van-index-anchor>
        <van-cell title="文本" />
        <van-cell title="文本" />
        <van-cell title="文本" />

        ...
      </van-index-bar>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
const router = useRouter();
const keywords = ref("");
const title = ref("深圳");
// const state = ref<{
//   list?: API.City[];
// }>({ list: [] });
const state = ref({
  list: [] as API.City[],
});
const indexList = ref([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
const onClickLeft = () => {
  router.back();
};
</script>

<style scoped lang="scss">
.city-arae {
  height: 100%;
  display: flex;
  flex-direction: column;
  .city-body {
    // height: 200px;
    flex: 1;
    background-color: rosybrown;
  }
}
</style>
