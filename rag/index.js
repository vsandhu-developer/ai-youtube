import { chat } from "./chat.js";
import { loadPdf } from "./prepare.js";

const pdfUrl = "./files/clean_code.pdf";

await loadPdf(pdfUrl);
chat();
