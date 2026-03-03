// src/index.ts

// Explicit exports (no need to import ./next-auth at all)
export * from "./auth";

// If you want to make sure augmentation is included, use a triple-slash reference:
/// <reference path="./next-auth.ts" />
