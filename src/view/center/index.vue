<template>
  <div>
    <van-button round type="primary" @click="hanldeSkip">
      跳转App页面
    </van-button>
    <hr />
    <van-button round type="primary" @click="hanldeSkip1">
      获取设备
    </van-button>
  </div>
</template>
<script setup lang="ts">
import { ref } from "vue";
import { callNative } from "@/utils/nativeBriage";
import { showToast } from "vant";
const hanldeSkip = async () => {
  try {
    await callNative("uniNavigateTo", "uniNavigateTo", {
      url: "/pages/center/center",
    });
  } catch (error: any) {
    console.log(error);
  }
};
const hanldeSkip1 = async () => {
  try {
    const res = await callNative("getDeviceInfo", "getDeviceInfo");
    console.log("原生返回结果：", JSON.stringify(res));
  } catch (error: any) {
    console.error("调用原生失败1：", error);
  }
};
</script>

<style scoped lang="scss"></style>
