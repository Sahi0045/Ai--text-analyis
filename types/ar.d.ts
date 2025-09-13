declare module 'ar.js' {
  export class ARjs {
    constructor(options: any);
    init(): void;
    update(): void;
  }
  
  export class THREEx {
    static ArToolkitSource: any;
    static ArToolkitContext: any;
    static ArMarkerControls: any;
  }
}

declare global {
  interface Window {
    THREEx: any;
  }
}