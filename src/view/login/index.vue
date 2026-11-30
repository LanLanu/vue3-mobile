<template>
  <div class="login-area">
    <van-nav-bar left-text="" left-arrow @click-left="onClickLeft" />
    <van-form @submit="onSubmit">
      <van-cell-group inset>
        <van-field
          v-model="username"
          name="username"
          label="手机号"
          placeholder="手机号"
          :rules="[{ required: true, message: '请填写手机号' }]"
        >
          <template #button v-if="false">
            <van-button
              v-if="count != 0"
              size="small"
              type="primary"
              :disabled="true"
            >
              {{ count }}
            </van-button>
            <van-button
              v-else
              size="small"
              type="primary"
              :disabled="verifyCodeDisabled"
              @click="verifyCode"
            >
              发送验证码
            </van-button>
          </template>
        </van-field>
        <van-field
          v-model="password"
          type="password"
          name="password"
          label="密码"
          placeholder="密码"
          :rules="[{ required: true, message: '请填写密码' }]"
        />
      </van-cell-group>
      <div style="margin: 16px">
        <van-button round block type="primary" native-type="submit">
          提交
        </van-button>
      </div>
    </van-form>
    <!-- <div class="token-area">
      <b>url秘钥：</b><span>{{ urltoken }}</span
      ><br />
      <b>postMessage秘钥：</b><span>{{ postMessageToken }}</span
      ><br />
      <b>通道状态：</b>
      <span :class="['channel-status', channelAlive ? 'ok' : 'err']">
        {{ channelAlive ? "已连接" : "未连接" }}
      </span>
    </div> -->
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from "vue";
import { useRouter } from "vue-router";
import { showToast } from "vant";
// import {
//   callApp,
//   pingApp,
//   clearAllPending,
//   channelAlive,
// } from "@/utils/app-bridge";

const count = ref(0);
const postMessageToken = ref<any>("");
const token = ref<any>("");
const urltoken = ref<any>("");
const router = useRouter();
const username = ref("13800000000");
const password = ref("123456");
const timer = ref<any>(null);

const onClickLeft = () => {
  router.back();
};
const verifyCodeDisabled = computed(() => {
  if (!username.value) return true;
  return false;
});
const verifyCode = () => {
  count.value = 5;
  if (timer.value) return;
  timer.value = setInterval(() => {
    if (count.value >= 1) {
      count.value--;
    } else {
      clearInterval(timer.value);
    }
  }, 1000);
};
const onSubmit = async (values: any) => {
  router.push("/cinema");
  // console.log("submit", values);
  // try {
  //   const tokenData = await callApp("getToken", { phone: username.value }, {
  //     timeout: 8000,
  //     maxRetry: 2,
  //     retryable: true,
  //   });
  //   token.value = tokenData.token;
  //   router.push("/cinema");
  // } catch (err: any) {
  //   showToast(`获取失败: ${err.code}`);
  // }
};

onMounted(() => {
  const searchParams = new URLSearchParams(window.location.search);
  urltoken.value = searchParams.get("urltoken") ?? "";
  // @ts-ignore
  uni.webView.postMessage({ data: { type: "h5Ready" } });
  // 启动探活，确认 App 通道可用
  // pingApp()
  //   .then(() => console.log("通道已就绪"))
  //   .catch((e) => console.warn("通道未就绪", e));
});

onBeforeUnmount(() => {
  // clearAllPending("page-unmount");
});
</script>

<style scoped lang="scss">
.token-area {
  padding: 20px;
}
.channel-status {
  &.ok {
    color: #07c160;
  }
  &.err {
    color: #ee0a24;
  }
}
</style>
