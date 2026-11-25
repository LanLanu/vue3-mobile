import { defineConfig } from "vite";
// import {fileURLToPath,URL} from "node:url"
import path from "path";
import vue from "@vitejs/plugin-vue";
import AutoImport from "unplugin-auto-import/vite";
import Components from "unplugin-vue-components/vite";
import { VantResolver } from "@vant/auto-import-resolver";
const timeStamp = new Date().getTime();
// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const isDEV = mode === "development";
  console.log(">>>>isProd>", isDEV);
  return {
    // isDEV ? "./" :
    base: "/h5/",
    plugins: [
      vue(),
      AutoImport({
        resolvers: [VantResolver()],
      }),
      Components({
        resolvers: [VantResolver()],
      }),
    ],
    // resolve:{
    //   alias:{
    //     // 需要在tsconfig.json中配置类型声明
    //     '@': fileURLToPath(new URL('./src', import.meta.url))
    //   }
    // },
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
      // import 导入组件时自动补全后缀文件
      extensions: [".mjs", ".js", ".ts", ".jsx", ".tsx", ".json", ".vue"],
    },
    server: {
      port: 8080,
      proxy: {
        "/api": {
          target: "http://localhost:3000",
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ""),
        },
        "/custom": {
          target: "http://localhost:3000",
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/custom/, ""),
        },
      },
    },
    // build: {
    //     outDir: "prod", // 修改为你想要的文件夹名称,
    //     sourcemap: false, // 不生成 source map
    //     terserOptions: {
    //       compress: {
    //         // 打包时清除 console 和 debug 相关代码
    //         drop_console: true,
    //         drop_debugger: true,
    //       },
    //     },
    //     rollupOptions: {
    //       // 输出配置
    //       output: {
    //         // 输出的文件自定义命名
    //         chunkFileNames: `js/[name]-[hash].${timeStamp}.js`,
    //         entryFileNames: `js/[name]-[hash].${timeStamp}.js`, // 控制其他资源（比如 CSS、图片等）的命名
    //         assetFileNames: `assets/[name]-[hash].${timeStamp}.[ext]`, // [ext] 是文件扩展名
    //       },
    //     },
    //   },
  };
});
// export default defineConfig({
//   base: "./" ,
//   plugins: [
//     vue(),
//     AutoImport({
//       resolvers: [VantResolver()],
//     }),
//     Components({
//       resolvers: [VantResolver()],
//     }),
//   ],
//   // resolve:{
//   //   alias:{
//   //     // 需要在tsconfig.json中配置类型声明
//   //     '@': fileURLToPath(new URL('./src', import.meta.url))
//   //   }
//   // },
//   resolve: {
//     alias: {
//       "@": path.resolve(__dirname, "./src"),
//     },
//     // import 导入组件时自动补全后缀文件
//     extensions: [".mjs", ".js", ".ts", ".jsx", ".tsx", ".json", ".vue"],
//   },
//   server: {
//     port: 8080,
//     proxy: {
//       "/api": {
//         target: "http://localhost:3000",
//         changeOrigin: true,
//         rewrite: (path) => path.replace(/^\/api/, ""),
//       },
//       "/custom": {
//         target: "http://localhost:3000",
//         changeOrigin: true,
//         rewrite: (path) => path.replace(/^\/custom/, ""),
//       },
//     },
//   },
//   // build: {
//   //     outDir: "prod", // 修改为你想要的文件夹名称,
//   //     sourcemap: false, // 不生成 source map
//   //     terserOptions: {
//   //       compress: {
//   //         // 打包时清除 console 和 debug 相关代码
//   //         drop_console: true,
//   //         drop_debugger: true,
//   //       },
//   //     },
//   //     rollupOptions: {
//   //       // 输出配置
//   //       output: {
//   //         // 输出的文件自定义命名
//   //         chunkFileNames: `js/[name]-[hash].${timeStamp}.js`,
//   //         entryFileNames: `js/[name]-[hash].${timeStamp}.js`, // 控制其他资源（比如 CSS、图片等）的命名
//   //         assetFileNames: `assets/[name]-[hash].${timeStamp}.[ext]`, // [ext] 是文件扩展名
//   //       },
//   //     },
//   //   },
// });
