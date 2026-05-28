// BẮT BUỘC PHẢI ĐẶT TRÊN CÙNG
import "dotenv/config"; 

import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { server } from "./server.js";
import { registerTools } from "./tools/index.js";

async function main() {
  registerTools();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  
  server.sendLoggingMessage({
    level: "info",
    data: "MCP Server (Modular) đã kết nối thành công qua luồng Stdio!",
  });
}

main().catch(console.error);