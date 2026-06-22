import { createRouter, createWebHistory } from "vue-router";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/",
      redirect: "/city",
      // component: () => import("../view/city/index.vue"),
    },
    {
      path: "/city",
      component: () => import("../view/city/index.vue"),
    },
    {
      path: "/home",
      component: () => import("../view/home/index.vue"),
    },
  ],
});
export default router;
