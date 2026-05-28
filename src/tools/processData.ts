import { server } from "../server.js";

// 1. Khai báo Schema (Giao diện cho AI)
export const processLargeDataSchema = {
  name: "process_large_data",
  description: "Xử lý một lượng dữ liệu lớn tốn nhiều thời gian.",
  inputSchema: {
    type: "object",
    properties: {
      items: { type: "number", description: "Số lượng bản ghi cần xử lý" },
    },
    required: ["items"],
  },
};

// 2. Hàm thực thi logic (Handler)
export async function handleProcessLargeData(args: any, progressToken?: string | number) {
  const items = args.items;

  // Ghi Log bắt đầu
  server.sendLoggingMessage({
    level: "info",
    data: `Bắt đầu xử lý ${items} bản ghi. Có ProgressToken: ${!!progressToken}`,
  });

  for (let i = 1; i <= items; i++) {
    // Giả lập xử lý tốn 1 giây/bản ghi
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Báo cáo Tiến trình (Progress)
    if (progressToken) {
      server.notification({
        method: "notifications/progress",
        params: {
          progressToken: progressToken,
          progress: i,
          total: items,
        },
      });
    }

    // Ghi Log chi tiết (Debug)
    server.sendLoggingMessage({
      level: "debug",
      data: `Đã xử lý xong bản ghi thứ ${i}`,
    });
  }

  // Ghi Log kết thúc
  server.sendLoggingMessage({
    level: "info",
    data: "Hoàn tất toàn bộ chu trình xử lý dữ liệu.",
  });

  return {
    content: [{ type: "text", text: `Đã xử lý thành công ${items} bản ghi!` }],
  };
}