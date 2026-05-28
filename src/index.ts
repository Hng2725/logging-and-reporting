import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { server } from "./server.js";
import { registerTools } from "./tools/index.js";

async function main() {
  // 1. Đăng ký toàn bộ Tools vào Server
  registerTools();

  // 2. Khởi tạo phương thức giao tiếp
  const transport = new StdioServerTransport();
  
  // 3. Kết nối
  await server.connect(transport);
  
  // Test gửi log hệ thống ngay khi boot xong
  server.sendLoggingMessage({
    level: "info",
    data: "MCP Server (Modular) đã kết nối thành công qua luồng Stdio!",
  });
}

main().catch(console.error);