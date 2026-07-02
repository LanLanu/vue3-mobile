// postcss.config.js  https://vant-ui.github.io/vant/#/zh-CN/advanced-usage
module.exports = {
  // 插件配置
  plugins: {
    // vant设计搞：375
    // 具体配置 https://github.com/evrone/postcss-px-to-viewport
    // "postcss-px-to-viewport": {
    //   // 无人维护更新-有风险
    //   viewportWidth: 375, // 设计搞宽度
    // },
    "postcss-pxtorem": {
      // 需要下周调整rem基准的js，位置：public/lib/flexible.js  https://github.com/amfe/lib-flexible/blob/2.0/index.js ，
      // rootValue: 37.5, // 设计稿 / 10
      // 动态函数形式，vant的按375.其他尺寸的，750
      rootValue({ file }) {
        return file.indexOf("vant") !== -1 ? 37.5 : 75;
      },
      propList: ["*"], // 需要转换的属性宽度高度等
    },
  },
};
