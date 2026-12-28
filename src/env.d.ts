/// <reference types="node" />

declare namespace NodeJS {
  interface ProcessEnv {
    readonly DATA_SOURCE?: string;
    readonly ERP_API_URL?: string;
    readonly ERP_API_TOKEN?: string;
    readonly ERP_API_TIMEOUT_MS?: string;
    readonly NEXT_PUBLIC_SITE_URL?: string;
    readonly NEXT_PUBLIC_PRODUCT_IMAGE_RESOLVER?: string;
  }
}
