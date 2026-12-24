declare module 'pdf-parse' {
  function pdfParse(data: Buffer | Uint8Array | ArrayBuffer): Promise<{ text: string; numpages: number; info: any; metadata: any; version: string }>;
  export default pdfParse;
}
