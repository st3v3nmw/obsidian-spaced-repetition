declare module "pagerank.js";

declare module "preact/src/jsx" {
    export namespace JSXInternal {
        type HTMLAttributes<_T> = Record<string, unknown>;
        type SignalLike<T> = { value: T };
    }
}

declare module "*.css" {
    const content: string;
    export default content;
}

// Bundled by esbuild.config.mjs: the code of a web worker, and a gzip compressed file
declare module "inline-worker:*" {
    const source: string;
    export default source;
}

declare module "gzip:*" {
    const data: Uint8Array<ArrayBuffer>;
    export default data;
}
