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
          <template #button>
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
  </div>
</template>
<script setup lang="ts">
import { ref, computed } from "vue";
import { useRouter } from "vue-router";
const count = ref(0);
const router = useRouter();
const username = ref("");
const password = ref("");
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
const onSubmit = (values: any) => {
  console.log("submit", values);
};
</script>

<style scoped lang="scss"></style>
