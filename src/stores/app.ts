// 选项式创建store
import { defineStore } from "pinia";
// 返回的是一个组合式函数
export const useApp = defineStore("app", {
  state: () => {
    return {
      isLoading: false,
      msg: "hellow",
    };
  },
  // 计算属性
  getters: {
    reverseMsg: (state) => {
      return state.msg.split("").reverse().join("");
    },
  },
  actions: {
    changeMsg(msg: string) {
      // this获取store实例
      this.msg = msg;
    },
    setLoading(isLoading: boolean) {
      this.isLoading = isLoading;
    },
  },
  persist: {
    // paths: ["msg"],
    // exclude: ["isLoading"],
    // storage:localStorage,
    storage: sessionStorage,
  },
});
