<template>
  <RouterView />
</template>
<script setup lang="ts">
import { ref } from "vue";
import request from "@/utils/request";
import { useApp } from "@/stores/app";
const app = useApp();

const handleTest = () => {
  console.log("test");
  request.get("/test").then((res) => {
    console.log(res);
  });
};
</script>
<style lang="scss">
// 全局样式
@import url("./global.scss");
</style>
