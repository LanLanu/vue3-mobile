<template>
  <div class="page-home">
    <div class="page-home-body">
      <router-view />
    </div>
    <div class="page-home-footer">
      <van-tabbar route>
        <van-tabbar-item to="/cinema" icon="home-o">影院</van-tabbar-item>
        <van-tabbar-item to="/city" icon="search" dot>城市</van-tabbar-item>
        <van-tabbar-item to="/films" icon="setting-o" badge="20"
          >电影</van-tabbar-item
        >
        <van-tabbar-item to="/center" icon="friends-o" badge="5"
          >我的</van-tabbar-item
        >
      </van-tabbar>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref } from "vue";
import { Button } from "vant";
const active = ref(0);
</script>

<style scoped lang="scss">
.page-home {
  height: 100%;
  display: flex;
  flex-direction: column;
  .page-home-body {
    flex: 1;
    background-color: sandybrown;
    overflow: auto;
  }
  .page-home-footer {
    height: 50px;
    background-color: silver;
  }
}
</style>
