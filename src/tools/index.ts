import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { server } from "../server.js";
import { processLargeDataSchema, handleProcessLargeData } from "./processData.js";

export function registerTools() {
  // Đăng ký danh sách Schema
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
      tools: [processLargeDataSchema], 
      // Thêm các schema khác vào mảng này nếu có
    };
  });

  // Điều phối các yêu cầu (Routing)
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args, _meta } = request.params;
    
    switch (name) {
      case "process_large_data":
        // Lấy progressToken từ meta và truyền vào hàm handler
        return handleProcessLargeData(args, _meta?.progressToken);
        
      // case "tool_khac":
      //   return handleToolKhac(...);

      default:
        throw new Error(`Tool không tồn tại: ${name}`);
    }
  });
}