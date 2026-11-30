<template>
  <div class="films-area">
    <van-tabs v-model:active="active" sticky>
      <van-tab title="黄金会员">
        <div class="vip-area">
          <RecycleScroller
            class="list-area"
            :items="list"
            :item-size="60"
            :buffer="4"
            key-field="id"
          >
            <template #default="{ item }">
              <div class="item-area">
                <img src="../../assets/VIP.png" alt="" />
                {{ item.label }}
              </div>
            </template>
          </RecycleScroller>
        </div>
      </van-tab>
      <van-tab title="砖石会员">内容 2</van-tab>
      <van-tab title="黑钻会员">内容 3</van-tab>
    </van-tabs>
  </div>
</template>
<script setup lang="ts">
import { ref } from "vue";
// @ts-ignore
import RecycleScroller from "@/components/recycleScroller.vue";
const active = ref(0);
const list = ref(
  Array(1000)
    .fill("")
    .map((_, index) => ({
      id: index + 1,
      label: `当前是第${index + 1}项会员数据`,
    })),
);
</script>

<style scoped lang="scss">
.films-area {
  height: 100%;
  overflow: auto;

  &::-webkit-scrollbar {
    display: none;
  }
}
.vip-area {
  width: 100%;
  padding: 16px;
  box-sizing: border-box;
  .list-area {
    height: 1200px;
    /* 删掉 overflow-y: auto; */
    .item-area {
      padding-left: 10px;
      display: flex;
      align-items: center;
      font-size: 26px;
      height: 100px;
      box-sizing: border-box;
      background-color: #fff;
      img {
        width: 50px;
        height: 50px;
        margin-right: 10px;
      }
    }
  }
}

.list-area::-webkit-scrollbar {
  display: none;
}
</style>
