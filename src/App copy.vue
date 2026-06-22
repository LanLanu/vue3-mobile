<template>
  <div>
    <h1>app</h1>
    <button @click="handleTest">测试</button>
    <p>
      {{ app.msg }}
    </p>
    <p>
      {{ app.reverseMsg }}
    </p>
    <p><button @click="app.changeMsg('历史')">修改msg</button></p>
    <p><button @click="app.setLoading(true)">修改msg</button></p>
  </div>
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
