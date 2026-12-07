export const attendre = (ms = 2_000) => new Promise((resolve) => setTimeout(resolve, ms));
