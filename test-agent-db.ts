import { Anthropic } from '@anthropic-ai/sdk';
import { MongoClient } from 'mongodb';
import 'dotenv/config'; // Tự động đọc file .env

// 1. Khởi tạo kết nối AI và Database từ file .env
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY, 
});

const mongoUri = process.env.MONGODB_URI as string;
const client = new MongoClient(mongoUri);

async function main() {
  try {
    // 2. Mở kết nối tới MongoDB Atlas
    await client.connect();
    const db = client.db('mcp_database');
    const usersCollection = db.collection('users');
    
    console.log(" Đã kết nối MongoDB Cloud thành công!");
    console.log(" Đang gửi yêu cầu cho Claude...");

    // 3. Gọi Claude và "trang bị" công cụ (Tool Use)
    const response = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 1024,
      tools: [
        {
          name: 'create_user',
          description: 'Lưu thông tin một người dùng mới vào cơ sở dữ liệu.',
          input_schema: {
            type: 'object',
            properties: {
              name: { type: 'string', description: 'Tên của người dùng' },
              email: { type: 'string', description: 'Địa chỉ email' },
              role: { type: 'string', description: 'Vai trò: admin hoặc user' }
            },
            required: ['name', 'email', 'role']
          }
        }
      ],
      messages: [
        {
          role: 'user',
          // Lời nhắc nhở AI tạo user
          content: 'Hãy tạo cho tôi một tài khoản tên là "API Key Tester 2", email là "apikey@cloud.com" với quyền "admin" nhé.'
        }
      ]
    });

    // 4. Xử lý phản hồi từ Claude
    if (response.stop_reason === 'tool_use') {
      // Tìm block chứa thông tin Tool mà Claude muốn gọi
      const toolCall = response.content.find(block => block.type === 'tool_use') as any;
      
      if (toolCall && toolCall.name === 'create_user') {
        console.log("\n  Claude yêu cầu sử dụng Tool: create_user");
        console.log(" Dữ liệu Claude bóc tách được:", toolCall.input);

        // 5. CHÍNH THỨC THỰC THI CHÈN VÀO MONGODB
        console.log("\n Đang tiến hành lưu vào MongoDB Atlas...");
        const insertResult = await usersCollection.insertOne(toolCall.input);
        
        console.log(`Thành công! Đã tạo User mới với ID: ${insertResult.insertedId}`);
      }
    } else {
        // Trường hợp Claude chỉ trả lời bằng chữ bình thường
        console.log(" Claude trả lời:", (response.content[0] as any).text);
    }

  } catch (error) {
    console.error("Có lỗi xảy ra:", error);
  } finally {
    // Đóng kết nối Database khi chạy xong
    await client.close();
  }
}

main();