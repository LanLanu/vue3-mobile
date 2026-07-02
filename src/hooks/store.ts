import { useApp } from "@/stores/app";
export function useStore() {
  return {
    appStore: useApp(),
  };
}
/**
 * 使用
 * import {useStore} from "@/hooks/store"
 * cobst {app} = useStore()
 * app.msg`
 *
 *
 */
