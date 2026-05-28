import { Server } from "@modelcontextprotocol/sdk/server/index.js";

// Khởi tạo Server và khai báo Capabilities
export const server = new Server(
  {
    name: "progress-and-logging-server",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
      logging: {}, // Bắt buộc phải có để báo cho Client
    },
  }
);