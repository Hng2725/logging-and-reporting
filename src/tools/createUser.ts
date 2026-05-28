// Tool này chỉ có test bằng Inspector
import { server } from "../server.js";
import { MongoClient } from "mongodb";

// Đọc chuỗi kết nối từ file .env
const mongoUri = process.env.MONGODB_URI as string;
const client = new MongoClient(mongoUri);

// 1. Khai báo Schema cho Tool
export const createUserSchema = {
  name: "create_user_with_progress",
  description: "Tạo người dùng mới trong MongoDB. Tích hợp báo cáo tiến độ và Log.",
  inputSchema: {
    type: "object",
    properties: {
      name: { type: "string", description: "Tên người dùng" },
      email: { type: "string", description: "Email người dùng" },
      role: { type: "string", description: "Vai trò (user/admin)" }
    },
    required: ["name", "email", "role"],
  },
};

// 2. Hàm xử lý logic (Có Progress & Logging)
export async function handleCreateUser(args: any, progressToken?: string | number) {
  const { name, email, role } = args;
  const totalSteps = 4; // Tổng cộng có 4 bước

  // Hàm tiện ích để báo cáo tiến trình về Client
  const reportProgress = (step: number) => {
    if (progressToken) {
      server.notification({
        method: "notifications/progress",
        params: { progressToken: progressToken, progress: step, total: totalSteps },
      });
    }
  };

  try {
    // --- BƯỚC 1: XÁC THỰC ---
    server.sendLoggingMessage({ level: "info", data: `[Bước 1] Nhận yêu cầu tạo user: ${email}` });
    reportProgress(1); 
    await new Promise(r => setTimeout(r, 1500)); // Cố tình delay 1.5s để dễ quan sát

    // --- BƯỚC 2: KẾT NỐI DATABASE ---
    server.sendLoggingMessage({ level: "debug", data: `[Bước 2] Đang mở kết nối tới MongoDB Atlas...` });
    reportProgress(2);
    await client.connect();
    const db = client.db('mcp_database');
    const usersCollection = db.collection('users');
    await new Promise(r => setTimeout(r, 1500));

    // --- BƯỚC 3: GHI DỮ LIỆU ---
    server.sendLoggingMessage({ level: "info", data: `[Bước 3] Đang Insert dữ liệu vào Collection...` });
    reportProgress(3);
    const result = await usersCollection.insertOne({ name, email, role, createdAt: new Date() });
    await new Promise(r => setTimeout(r, 1500));

    // --- BƯỚC 4: HOÀN TẤT ---
    server.sendLoggingMessage({ level: "info", data: `[Bước 4] Thành công! Đã tạo user ID: ${result.insertedId}` });
    reportProgress(4);

    return {
      content: [{ type: "text", text: `Đã lưu user ${name} vào MongoDB thành công với ID: ${result.insertedId}` }]
    };

  } catch (error: any) {
    // Bắt lỗi và gửi log lỗi
    server.sendLoggingMessage({ level: "error", data: `LỖI: ${error.message}` });
    throw error;
  }
}