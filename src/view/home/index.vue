<template>
  <van-tabbar v-model="active">
    <van-tabbar-item to="/home" icon="home-o">标签</van-tabbar-item>
    <van-tabbar-item to="/home" icon="search" dot>标签</van-tabbar-item>
    <van-tabbar-item to="/home" icon="setting-o" badge="20"
      >标签</van-tabbar-item
    >
    <van-tabbar-item to="/home" icon="friends-o" badge="5"
      >标签</van-tabbar-item
    >
  </van-tabbar>
</template>
<script setup lang="ts">
import { ref } from "vue";
import { Button } from "vant";
const active = ref(0);
</script>

<style scoped lang="scss"></style>
