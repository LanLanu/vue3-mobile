<template>
  <div class="cinema-film-banner">
    <div class="swiper" ref="swiperRef">
      <div class="swiper-wrapper">
        <div class="swiper-slide">
          <img src="../../../assets/R-C.jpg" alt="" srcset="" />
        </div>
        <div class="swiper-slide">
          <img src="../../../assets/R-C.jpg" alt="" srcset="" />
        </div>
        <div class="swiper-slide">
          <img src="../../../assets/R-C.jpg" alt="" srcset="" />
        </div>
        <div class="swiper-slide">
          <img src="../../../assets/R-C.jpg" alt="" srcset="" />
        </div>
        <div class="swiper-slide">
          <img src="../../../assets/R-C.jpg" alt="" srcset="" />
        </div>
        <div class="swiper-slide">
          <img src="../../../assets/R-C.jpg" alt="" srcset="" />
        </div>
        <div class="swiper-slide">
          <img src="../../../assets/R-C.jpg" alt="" srcset="" />
        </div>
        <div class="swiper-slide">
          <img src="../../../assets/R-C.jpg" alt="" srcset="" />
        </div>
        <div class="swiper-slide">
          <img src="../../../assets/R-C.jpg" alt="" srcset="" />
        </div>
        <div class="swiper-slide">
          <img src="../../../assets/R-C.jpg" alt="" srcset="" />
        </div>
      </div>
      <div class="three"></div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref, onMounted } from "vue";
import Swiper from "swiper";
import { useRoute } from "vue-router";
import "swiper/css/bundle";
const route = useRoute();
const swiperRef = ref<HTMLElement | null>(null);
onMounted(() => {
  console.log(">>>>>路由参数", route.params);
  const swipter = new Swiper(swiperRef.value!, {
    slideToClickedSlide: true, // 开启点击
    slidesPerView: 3, // 一个屏幕显示多少个
    // spaceBetween: 16, // 间隔
    centeredSlides: true, // 激活的居中
    // 1、配置事件
    // on: {
    //   slideChange() {
    //     console.log(">>>>>切换了");
    //   },
    // },
  });
  //   2、主动设置事件
  swipter.on("slideChange", function () {
    console.log(">>>>>切换");
    console.log(">>>>>当前切换的index", swipter.activeIndex);
  });
});
</script>

<style scoped lang="scss">
.cinema-film-banner {
  padding-top: 100px;
  .swiper {
    position: relative;
    box-sizing: border-box;
    height: 160px;
    background-color: cadetblue;
    img {
      width: 72px;
      height: 104px;
    }
  }
  .swiper-slide {
    padding: 0;
    margin: 0;
    box-sizing: border-box;
    text-align: center;
    font-size: 18px;
    padding-top: 26px;
    /* Center slide text vertically */
    display: flex;
    justify-content: center;
    align-items: center;
    transition: padding 300ms;
    // transform: scale(0.8);
  }
  .swiper-slide-active {
    padding-top: 0;
    // transform: scale(1);
    img {
      width: 90px;
      height: 130px;
    }
  }
  .three {
    position: absolute;
    bottom: 0;
    left: 50%;
    width: 0;
    height: 0;
    border-width: 10px 5px 10px 5px;
    border-color: transparent transparent #fff transparent;
    border-style: solid;
  }
}
</style>
