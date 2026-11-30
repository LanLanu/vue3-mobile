// Vite ?url 资产导入类型(用于 pdfjs worker 等)
declare module "*?url" {
  const src: string;
  export default src;
}
