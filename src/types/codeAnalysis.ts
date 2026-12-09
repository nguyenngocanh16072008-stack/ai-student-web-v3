/*
 * File này định nghĩa các kiểu dữ liệu TypeScript dùng chung cho chức năng
 * "Giải thích và sửa lỗi mã C++" (/giai-thich-code) giữa trình duyệt và máy chủ.
 */

// Một mục giải thích cho từng dòng hoặc nhóm dòng lệnh liên quan trong đoạn mã C++
export interface LineExplanationItem {
  lineRef: string; // Nhãn dòng tương ứng (ví dụ: "Dòng 1", "Dòng 4–6")
  codeSnippet: string; // Trích ngắn câu lệnh ở dòng đó để người mới dễ đối chiếu
  explanation: string; // Giải thích bằng tiếng Việt đơn giản, dễ hiểu cho sinh viên năm nhất
}

// Một lỗi cú pháp hoặc lỗi logic được phát hiện kèm nguyên nhân và gợi ý tự sửa ngắn gọn
export interface CodeErrorItem {
  lineRef: string; // Vị trí dòng xảy ra lỗi (ví dụ: "Dòng 5")
  errorTitle: string; // Tên lỗi ngắn gọn (ví dụ: "Quên kiểm tra n < 2")
  reason: string; // Giải thích vì sao đoạn mã này bị lỗi hoặc chạy sai
  fixGuidance: string; // Hướng dẫn chỉnh sửa ngắn gọn (không viết lại toàn bộ chương trình)
}

// Cấu trúc kết quả phân tích mã C++ chuẩn hóa trả về từ API POST /api/analyze-code
export interface CodeAnalysisResult {
  isCppCode: boolean; // true nếu nội dung dán vào là mã C++, false nếu là văn bản/ngôn ngữ khác
  nonCppMessage?: string; // Lời nhắc lịch sự của Sinh viên AI khi đầu vào không phải mã C++
  suggestedCppCode?: string; // Đoạn mã C++ ngắn đúng kiểu được AI đề xuất để người học thử lại
  summary: string; // Phần (1): Tóm tắt mục đích đoạn mã trong 2–3 câu
  lineExplanations: LineExplanationItem[]; // Phần (2): Giải thích lần lượt từng dòng
  hasErrors: boolean; // Cờ cho biết có phát hiện lỗi cú pháp/logic hay không
  errors: CodeErrorItem[]; // Phần (3): Danh sách các lỗi và hướng dẫn sửa (rỗng nếu không có lỗi)
}
