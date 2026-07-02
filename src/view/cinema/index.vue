<template>
  <div class="cinema-area">
    <h1>电影院</h1>
    <van-button @click="router.push('/cinema/123/film/233/3213124')"
      >详情</van-button
    >
    <van-button @click="router.push('/login')">登录页</van-button>
    <van-tabs v-model:active="active" sticky>
      <van-tab title="标签 1">
        <div v-for="value in 50">{{ value }}</div>
      </van-tab>
      <van-tab title="标签 2">内容 2</van-tab>
      <van-tab title="标签 3">内容 3</van-tab>
      <van-tab title="标签 4">内容 12</van-tab>
    </van-tabs>
  </div>
</template>
<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
const router = useRouter();
const active = ref(0);
</script>

<style scoped lang="scss">
.cinema-area {
  // height: 150%;
  ::v-deep(.vant-tabs__content) {
    flex: 1;
  }
}
</style>
