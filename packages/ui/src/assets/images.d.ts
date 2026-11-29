// Bundlers (Vite in the extension and the Android app) hand a built image's URL to a `.png` import;
// the ui package ships none of its own loader, so the type lives here.
declare module '*.png' {
  const src: string;
  export default src;
}
declare module '*.svg' {
  const src: string;
  export default src;
}
