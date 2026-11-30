import { createRouter, createWebHistory } from "vue-router";
import { useStore } from "@/hooks/store";
const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/",
      name: "home",
      redirect: "/city",
      component: () => import("../view/home/index.vue"),
      children: [
        {
          path: "/city",
          name: "city",
          meta: {
            needLogin: true,
          },
          component: () => import("../view/city/index.vue"),
        },
        {
          path: "/films",
          name: "films",
          component: () => import("../view/films/index.vue"),
          beforeEnter: (to, from) => {
            const { appStore } = useStore();
            // 如果城市为空就去城市页面选择城市
            if (!appStore.msg) {
              // return "/city";
              return { name: "city" };
            }
          },
        },
        {
          // TODO ?表示可选  http://localhost:8080/cinema/123/film/233/时间戳
          path: "/cinema/:cinemaId/film/:filmId?/:time?",
          name: "cinemaDetail",
          component: () => import("../view/cinema/components/detail.vue"),
        },
        {
          path: "/cinema",
          name: "cinema",
          component: () => import("../view/cinema/index.vue"),
        },
        {
          path: "/cinema",
          name: "cinema",
          component: () => import("../view/cinema/index.vue"),
        },
        {
          path: "/cinema",
          name: "cinema",
          component: () => import("../view/cinema/index.vue"),
        },
        {
          path: "/center",
          name: "center",
          component: () => import("../view/center/index.vue"),
        },
      ],
    },
    {
      path: "/login",
      name: "login",
      component: () => import("../view/login/index.vue"),
    },
  ],
});
router.beforeEach((to) => {
  const { appStore } = useStore();
  // 如果没有登录就跳转到登录页面
  if (to.meta.needLogin) {
    return { name: "login", query: { redirect: to.fullPath } };
  }
});
export default router;
