/*
 * File này định nghĩa các kiểu dữ liệu TypeScript cho trang "Bài tập & Kiểm tra" (/bai-tap),
 * bao gồm cấu trúc bài tập thực hành C++, kết quả nhận xét từ Sinh viên AI và câu hỏi trắc nghiệm.
 */

// Mức độ khó của bài tập thực hành C++
export type ExerciseDifficulty = 'easy' | 'medium';

// Một ví dụ mẫu (Input / Output) đi kèm đề bài tập
export interface ExerciseSample {
  input: string; // Dữ liệu đầu vào mẫu
  output: string; // Kết quả đầu ra tương ứng
  note?: string; // Ghi chú giải thích ngắn cho ví dụ (không bắt buộc)
}

// Cấu trúc dữ liệu chuẩn cho một bài tập thực hành C++
export interface Exercise {
  id: string; // Mã định danh duy nhất của bài tập (ví dụ: 'easy-1')
  title: string; // Tên bài tập
  difficulty: ExerciseDifficulty; // Mức độ để phục vụ lọc nhanh
  difficultyLabel: string; // Nhãn tiếng Việt hiển thị (ví dụ: 'Mức Dễ', 'Mức Trung bình')
  topic: string; // Chủ đề kiến thức trọng tâm
  shortDescription: string; // Mô tả ngắn 1 dòng hiển thị ở danh sách bên trái
  statement: string; // Nội dung đầy đủ của đề bài
  inputSpec: string; // Quy cách dữ liệu vào
  outputSpec: string; // Quy cách dữ liệu ra
  samples: ExerciseSample[]; // Danh sách ví dụ mẫu
  hints: string[]; // Danh sách 3 gợi ý mở dần từng bước
}

// Một lỗi hoặc điểm cần chỉnh sửa mà Sinh viên AI phát hiện trong bài làm của sinh viên
export interface ExerciseReviewIssue {
  lineRef: string; // Vị trí dòng hoặc vùng logic liên quan (ví dụ: 'Dòng 7' hoặc 'Điều kiện biên')
  title: string; // Tên ngắn gọn của vấn đề
  detail: string; // Giải thích rõ vì sao lỗi hoặc chưa đúng với yêu cầu đề bài
  fixHint: string; // Gợi ý hướng tự sửa ngắn gọn (không viết hộ toàn bộ lời giải)
}

// Kết quả nhận xét có cấu trúc trả về từ API POST /api/review-exercise
export interface ExerciseReviewResult {
  isCppCode: boolean; // true nếu người học dán mã C++, false nếu không phải mã nguồn C++
  verdict: 'correct' | 'needs_improvement' | 'not_cpp'; // Đánh giá tổng thể bài làm
  summary: string; // Nhận xét chung ngắn gọn, khích lệ của Sinh viên AI
  strengths: string[]; // Những điểm người học đã làm tốt
  issues: ExerciseReviewIssue[]; // Các lỗi cú pháp, lỗi logic hoặc trường hợp biên cần sửa
  nextSteps: string[]; // Gợi ý bước tiếp theo để người học tự hoàn thiện bài
}

// 4 ký hiệu đáp án chuẩn cho câu hỏi trắc nghiệm
export type QuizOptionKey = 'A' | 'B' | 'C' | 'D';

// Cấu trúc một câu hỏi trắc nghiệm A/B/C/D về Số nguyên tố và Vòng lặp C++
export interface QuizQuestion {
  id: string; // Mã câu hỏi duy nhất trong lượt làm bài
  question: string; // Nội dung câu hỏi tiếng Việt
  codeSnippet?: string; // Đoạn mã C++ minh họa ngắn đi kèm câu hỏi (nếu có)
  options: Record<QuizOptionKey, string>; // 4 phương án lựa chọn A, B, C, D
  correctAnswer: QuizOptionKey; // Đáp án đúng
  explanation: string; // Giải thích chi tiết bằng tiếng Việt sau khi nộp bài
}
