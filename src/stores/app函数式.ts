// 函数式创建store
import { defineStore } from "pinia"
import {ref,computed} from "vue"
export const useApp =defineStore("app",()=>{
    const count = ref<number>(0)
    const double = computed(()=>count.value*2)
    function increment(){
        count.value++
    }
    function decrement(){
        count.value--
    }
    return {
        count,
        double,
        decrement,
        increment
    }
})