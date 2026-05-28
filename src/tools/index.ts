import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { server } from "../server.js";

// Import Schema và Handler ta vừa tạo
import { createUserSchema, handleCreateUser } from "./createUser.js";

export function registerTools() {
  // 1. Khai báo danh sách công cụ
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
      tools: [createUserSchema], 
    };
  });

  // 2. Xử lý khi AI gọi công cụ
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args, _meta } = request.params;
    
    switch (name) {
      case "create_user_with_progress":
        // Trích xuất progressToken và truyền vào hàm
        return handleCreateUser(args, _meta?.progressToken);

      default:
        throw new Error(`Tool không tồn tại: ${name}`);
    }
  });
}