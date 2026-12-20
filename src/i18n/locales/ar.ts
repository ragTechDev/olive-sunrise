// Every Arabic words file, gathered so the build puts them in one chunk, fetched only when Arabic is chosen (src/i18n/load.ts).
export default import.meta.glob("/src/**/*.ar.ts", { eager: true });
