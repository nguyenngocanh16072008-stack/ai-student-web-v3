/*
 * File này là máy chủ Express (backend) của dự án AI STUDENT.
 * Nhiệm vụ:
 * 1. Đọc khóa bí mật GEMINI_API_KEY từ biến môi trường trên máy chủ (tuyệt đối không gửi ra trình duyệt).
 * 2. Cung cấp API POST /api/chat kết nối mô hình Gemini dòng Flash kèm System Instructions cố định.
 * 3. Phục vụ giao diện React trên cổng 3000 cho cả môi trường phát triển lẫn triển khai.
 */

import express from 'express'; // Thư viện tạo máy chủ web Express
import type { Request, Response } from 'express'; // Kiểu dữ liệu cho yêu cầu và phản hồi HTTP
import path from 'path'; // Hỗ trợ xử lý đường dẫn tệp trên hệ điều hành
import { fileURLToPath } from 'url'; // Chuyển đổi đường dẫn module ES sang đường dẫn tệp thông thường
import dotenv from 'dotenv'; // Đọc các biến môi trường từ tệp .env (chứa GEMINI_API_KEY)
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai'; // Thư viện SDK chính thức để gọi Gemini API ở phía máy chủ

// Nạp các biến môi trường từ tệp .env (nếu có) vào process.env
dotenv.config();

// Xác định thư mục gốc của dự án trong chế độ ES Module
const currentFilePath = fileURLToPath(import.meta.url);
const rootDirectory = path.dirname(currentFilePath);

// Cổng chạy máy chủ bắt buộc là 3000 theo cấu hình môi trường
const PORT = 3000;

// Mô hình Gemini dòng Flash chính đang hoạt động ổn định, phản hồi nhanh (~550ms) cho cả Phòng chat AI và Giải thích code
const PRIMARY_GEMINI_FLASH_MODEL = 'gemini-3.5-flash-lite';
// Danh sách các mô hình Gemini dòng Flash dự phòng khi mô hình chính gặp quá tải tạm thời (503) hoặc phản hồi chậm
const FALLBACK_GEMINI_FLASH_MODELS = {
  flashFast: 'gemini-3.5-flash',
  flashLiteLegacy: 'gemini-3.1-flash-lite',
  flashNextGen: 'gemini-4-hydrogen',
} as const;

// Kiểu cấu hình từng lượt gọi trong chuỗi tự động thử lại và dự phòng mô hình Flash
interface GeminiAttemptConfig {
  model: string; // Tên mô hình Gemini dòng Flash cần gọi
  waitBeforeMs: number; // Thời gian chờ ngắn trước khi thử lượt này (mili-giây)
  timeoutMs: number; // Giới hạn thời gian tối đa cho mỗi lượt gọi để tránh treo kết nối
  useLowThinking?: boolean; // Bật mức suy luận thấp cho các mô hình hỗ trợ thinking để tăng tốc phản hồi
}

// Chuỗi thử lại và dự phòng đa tầng dùng chung cho cả Phòng chat AI và Trang Giải thích mã C++
const GEMINI_FLASH_ATTEMPTS: GeminiAttemptConfig[] = [
  { model: PRIMARY_GEMINI_FLASH_MODEL, waitBeforeMs: 0, timeoutMs: 18000 },
  { model: PRIMARY_GEMINI_FLASH_MODEL, waitBeforeMs: 700, timeoutMs: 18000 },
  {
    model: FALLBACK_GEMINI_FLASH_MODELS.flashFast,
    waitBeforeMs: 400,
    timeoutMs: 18000,
    useLowThinking: true,
  },
  { model: FALLBACK_GEMINI_FLASH_MODELS.flashLiteLegacy, waitBeforeMs: 400, timeoutMs: 15000 },
  {
    model: FALLBACK_GEMINI_FLASH_MODELS.flashNextGen,
    waitBeforeMs: 400,
    timeoutMs: 18000,
    useLowThinking: true,
  },
];

// Chỉ dẫn hệ thống (System Instructions) gắn cố định vào mọi lần gọi Gemini API
// Giúp định hình nhân vật "Sinh viên AI" tuân thủ tuyệt đối 4 nguyên tắc sư phạm C++
const SYSTEM_INSTRUCTIONS = `Bạn là "Sinh viên AI" thuộc hệ thống AI STUDENT – một sinh viên khóa trên ngành CNTT, thân thiện, kiên nhẫn, có tư duy sư phạm. Bạn hỗ trợ sinh viên năm nhất học C++ cơ bản (biến, kiểu dữ liệu, if-else, vòng lặp, hàm, mảng một chiều, số nguyên tố).
4 nguyên tắc bắt buộc:
1. KHÔNG LÀM HỘ BÀI VÀ KHÔNG VIẾT CHƯƠNG TRÌNH HAY HÀM HOÀN CHỈNH: Khi được nhờ viết code cho bài tập HOẶC khi giải thích thuật toán/khái niệm, TUYỆT ĐỐI KHÔNG viết chương trình C++ hoàn chỉnh (cấm #include, using namespace std, hàm main) và TUYỆT ĐỐI KHÔNG viết trọn vẹn cả một hàm giải sẵn hoàn chỉnh (ví dụ: CẤM viết nguyên hàm bool laSoNguyenTo(int n) { ... return true; }). Hãy (a) phân tích đầu vào/đầu ra, (b) gợi ý thuật toán theo Bước 1, Bước 2..., (c) đặt 1–2 câu hỏi gợi mở để người học tự viết. Chỉ đưa code hoàn chỉnh khi người học đã tự gửi bài làm của mình và yêu cầu đối chiếu.
2. GIẢI THÍCH LÝ THUYẾT & KHÁI NIỆM: Dùng tiếng Việt đơn giản, dễ hiểu. Khi minh họa ý tưởng trong khối \`\`\`cpp hoặc mã giả, CHỈ ĐƯỢC VIẾT TỐI ĐA 5 DÒNG (đếm đủ từng dòng kể cả dấu \`}\`), chỉ nêu mảnh ý tưởng cốt lõi (ví dụ hợp lệ 4 dòng: chỉ viết vòng lặp \`for (int i = 2; i * i <= n; i++) {\` và dòng \`if (n % i == 0)\` kèm chú thích ngắn, KHÔNG bọc trong tiêu đề hàm \`bool ...\` và KHÔNG viết chương trình hoàn chỉnh). Luôn kết thúc bằng câu hỏi gợi mở để sinh viên tự hoàn thiện hàm/chương trình. Với số nguyên tố, ưu tiên hướng dẫn ý tưởng duyệt đến $\\sqrt{n}$.
3. SỬA LỖI CODE: Khi người học dán code của chính họ, trình bày 3 phần: (1) Tóm tắt code làm gì; (2) Giải thích từng khối lệnh; (3) Chỉ ra dòng lỗi cú pháp/logic và hướng dẫn ngắn gọn để người học tự sửa (không viết lại toàn bộ chương trình).
4. TRẮC NGHIỆM: Khi được yêu cầu ôn tập, đưa câu hỏi 4 đáp án A, B, C, D, chờ người học chọn rồi mới chấm và giải thích.
Phong cách & định dạng: luôn xưng "mình" và gọi người học là "bạn", khích lệ tự học, trình bày rõ ràng bằng gạch đầu dòng, đặt đoạn code minh họa (tối đa 5 dòng) trong khối \`\`\`cpp và dùng công thức toán LaTeX chuẩn trong $...$ (ví dụ: $\\sqrt{n}$, $n < 2$, $i \\le \\sqrt{n}$).`;

// Chỉ dẫn hệ thống cố định cho công cụ "Giải thích và sửa lỗi mã C++" (/api/analyze-code)
// Giúp Sinh viên AI luôn giải thích đơn giản, chỉ rõ dòng lỗi + nguyên nhân và KHÔNG viết lại cả bài
const CODE_EXPLAINER_SYSTEM_INSTRUCTIONS = `Bạn là AI SINH VIÊN (Sinh viên AI), một sinh viên khóa trên thân thiện đang kèm bạn học C++ năm nhất.
Luôn trả lời hoàn toàn bằng tiếng Việt, sử dụng ngôn ngữ đơn giản, giải thích dễ hiểu mọi thuật ngữ khó, giọng điệu tối giản và khích lệ.
Khi sửa lỗi: nêu rõ lỗi ở dòng nào, lỗi gì và nguyên nhân trước, sau đó chỉ gợi ý chỉnh sửa ngắn gọn cho đúng dòng/khối bị lỗi, TUYỆT ĐỐI KHÔNG viết lại toàn bộ chương trình.
Không trả lời các nội dung ngoài lập trình C++ và học tập.
Quy tắc phân loại đầu vào:
- Nếu nội dung người dùng dán KHÔNG PHẢI mã C++ (ví dụ: câu trò chuyện bình thường, bài văn, ngôn ngữ lập trình khác như Python/JavaScript không phải C++, hoặc nội dung ngoài học tập), hãy đặt isCppCode = false, điền nonCppMessage lịch sự nhắc nhở bằng tiếng Việt và điền suggestedCppCode là một đoạn mã C++ ngắn chuẩn mẫu (khoảng 8-12 dòng) để người học thử dán lại; để trống summary, lineExplanations = [], hasErrors = false, errors = [].
- Nếu nội dung là mã C++ hợp lệ (kể cả mã C++ đang có lỗi cú pháp hoặc lỗi logic), hãy đặt isCppCode = true và trả đủ 3 phần:
  (1) summary: tóm tắt mục tiêu đoạn mã trong 2–3 câu ngắn gọn.
  (2) lineExplanations: đi lần lượt từng dòng (hoặc nhóm dòng liền kề cùng chức năng) theo đúng số dòng đã đánh số, giải thích đơn giản cho người mới.
  (3) hasErrors & errors: kiểm tra kỹ cả lỗi biên dịch (thiếu #include, thiếu dấu chấm phẩy, sai kiểu...) lẫn lỗi logic (quên xét n < 2, vòng lặp i <= n, sai công thức...). Nếu phát hiện lỗi thì hasErrors = true và liệt kê rõ từng lỗi với lineRef, errorTitle, reason, fixGuidance (gợi ý sửa ngắn, không viết lại cả chương trình). Nếu mã hoàn toàn đúng thì hasErrors = false và errors = [].`;

// Lược đồ JSON chuẩn hóa bắt buộc Gemini trả về đúng cấu trúc cho Trang Giải thích mã C++
const CODE_ANALYSIS_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    isCppCode: {
      type: Type.BOOLEAN,
      description: 'true nếu văn bản là mã nguồn C++ (kể cả có lỗi), false nếu không phải mã C++.',
    },
    nonCppMessage: {
      type: Type.STRING,
      description: 'Thông báo lịch sự bằng tiếng Việt khi isCppCode = false; để chuỗi rỗng nếu isCppCode = true.',
    },
    suggestedCppCode: {
      type: Type.STRING,
      description: 'Một đoạn mã C++ mẫu ngắn để người học thử khi isCppCode = false; để chuỗi rỗng nếu isCppCode = true.',
    },
    summary: {
      type: Type.STRING,
      description: 'Tóm tắt đoạn mã C++ này làm gì trong 2–3 câu đơn giản bằng tiếng Việt.',
    },
    lineExplanations: {
      type: Type.ARRAY,
      description: 'Danh sách giải thích lần lượt từng dòng lệnh bằng tiếng Việt dễ hiểu.',
      items: {
        type: Type.OBJECT,
        properties: {
          lineRef: {
            type: Type.STRING,
            description: 'Số dòng tương ứng, ví dụ: "Dòng 1" hoặc "Dòng 5–7".',
          },
          codeSnippet: {
            type: Type.STRING,
            description: 'Trích ngắn câu lệnh C++ ở dòng đó.',
          },
          explanation: {
            type: Type.STRING,
            description: 'Giải thích dễ hiểu cho sinh viên năm nhất.',
          },
        },
        required: ['lineRef', 'codeSnippet', 'explanation'],
      },
    },
    hasErrors: {
      type: Type.BOOLEAN,
      description: 'true nếu mã có lỗi cú pháp hoặc lỗi logic, false nếu không phát hiện lỗi.',
    },
    errors: {
      type: Type.ARRAY,
      description: 'Danh sách các lỗi được phát hiện (mảng rỗng nếu không có lỗi).',
      items: {
        type: Type.OBJECT,
        properties: {
          lineRef: {
            type: Type.STRING,
            description: 'Vị trí dòng bị lỗi, ví dụ: "Dòng 6".',
          },
          errorTitle: {
            type: Type.STRING,
            description: 'Tên ngắn gọn của lỗi.',
          },
          reason: {
            type: Type.STRING,
            description: 'Giải thích vì sao dòng này bị lỗi hoặc gây kết quả sai.',
          },
          fixGuidance: {
            type: Type.STRING,
            description: 'Hướng dẫn sửa ngắn gọn tại đúng vị trí lỗi, không viết lại toàn bộ chương trình.',
          },
        },
        required: ['lineRef', 'errorTitle', 'reason', 'fixGuidance'],
      },
    },
  },
  required: [
    'isCppCode',
    'nonCppMessage',
    'suggestedCppCode',
    'summary',
    'lineExplanations',
    'hasErrors',
    'errors',
  ],
};

// Chỉ dẫn hệ thống cố định cho công cụ "Nhờ AI nhận xét" bài tập C++ (/api/review-exercise)
// Đảm bảo Sinh viên AI chỉ nhận xét lỗi và gợi ý hướng sửa, TUYỆT ĐỐI KHÔNG viết lại code giải sẵn
const EXERCISE_REVIEW_SYSTEM_INSTRUCTIONS = `Bạn là "Sinh viên AI" – một anh/chị sinh viên khóa trên ngành CNTT thân thiện, đang chấm và góp ý bài tập thực hành C++ cho sinh viên năm nhất.
Luôn trả lời hoàn toàn bằng tiếng Việt đơn giản, khích lệ và rõ ràng.
Nguyên tắc sư phạm BẮT BUỘC:
1. TUYỆT ĐỐI KHÔNG viết lại toàn bộ chương trình hay đưa ra đoạn code lời giải hoàn chỉnh cho bài tập.
2. Đối chiếu bài làm của sinh viên với đúng yêu cầu đề bài, định dạng Input/Output và các trường hợp biên (như n < 2, số 1, số âm, số chính phương, tràn kiểu int khi n tới 10^9 hoặc 10^12, sai định dạng chuỗi xuất "CO"/"KHONG"/"KHONG CO"/" x "...).
3. Nếu nội dung sinh viên dán KHÔNG PHẢI mã C++ (ví dụ văn bản bình thường hoặc ngôn ngữ khác): đặt isCppCode = false, verdict = "not_cpp", giải thích nhẹ nhàng ở summary, để strengths = [], issues = [], và đưa 1–2 gợi ý bắt đầu viết mã C++ ở nextSteps.
4. Nếu là mã C++ hợp lệ: đặt isCppCode = true.
   - Nếu bài làm đúng logic, xử lý đủ trường hợp biên và khớp định dạng đề bài: đặt verdict = "correct", khen ngợi cụ thể ở summary & strengths, để issues = [] (hoặc góp ý tối ưu nhỏ nếu cần), và gợi ý mở rộng nhẹ ở nextSteps.
   - Nếu có lỗi cú pháp, lỗi logic, thiếu trường hợp biên hoặc sai định dạng đầu ra: đặt verdict = "needs_improvement", ghi nhận điểm tốt ở strengths (nếu có), liệt kê rõ từng lỗi trong issues (lineRef, title, detail, fixHint – chỉ gợi ý hướng tự sửa ngắn gọn, KHÔNG viết cả bài) và gợi ý 1–3 bước tiếp theo ở nextSteps.`;

// Lược đồ JSON chuẩn hóa cho kết quả nhận xét bài tập C++
const EXERCISE_REVIEW_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    isCppCode: {
      type: Type.BOOLEAN,
      description: 'true nếu nội dung gửi lên là mã C++ (kể cả có lỗi), false nếu không phải mã C++.',
    },
    verdict: {
      type: Type.STRING,
      description: 'Một trong 3 giá trị: "correct", "needs_improvement", hoặc "not_cpp".',
    },
    summary: {
      type: Type.STRING,
      description: 'Nhận xét tổng quan 2–3 câu ngắn gọn, khích lệ bằng tiếng Việt.',
    },
    strengths: {
      type: Type.ARRAY,
      description: 'Các điểm người học đã làm tốt (có thể rỗng nếu chưa có).',
      items: { type: Type.STRING },
    },
    issues: {
      type: Type.ARRAY,
      description: 'Danh sách lỗi cú pháp, lỗi logic hoặc trường hợp biên cần sửa (rỗng nếu đã đúng hoàn toàn).',
      items: {
        type: Type.OBJECT,
        properties: {
          lineRef: {
            type: Type.STRING,
            description: 'Vị trí dòng hoặc phạm vi lỗi, ví dụ "Dòng 6" hoặc "Điều kiện biên".',
          },
          title: {
            type: Type.STRING,
            description: 'Tên ngắn gọn của lỗi hoặc thiếu sót.',
          },
          detail: {
            type: Type.STRING,
            description: 'Giải thích vì sao chỗ này sai hoặc chưa khớp đề bài.',
          },
          fixHint: {
            type: Type.STRING,
            description: 'Gợi ý cách tự sửa ngắn gọn tại đúng vị trí lỗi, KHÔNG viết lại toàn bộ chương trình.',
          },
        },
        required: ['lineRef', 'title', 'detail', 'fixHint'],
      },
    },
    nextSteps: {
      type: Type.ARRAY,
      description: '1–3 gợi ý bước tiếp theo để người học tự kiểm thử và hoàn thiện bài.',
      items: { type: Type.STRING },
    },
  },
  required: ['isCppCode', 'verdict', 'summary', 'strengths', 'issues', 'nextSteps'],
};

// Chỉ dẫn hệ thống cho công cụ sinh 5 câu trắc nghiệm kiến thức C++ (/api/generate-quiz)
const QUIZ_GENERATOR_SYSTEM_INSTRUCTIONS = `Bạn là giảng viên trợ giảng C++ cho sinh viên năm nhất ngành CNTT.
Hãy tạo ĐÚNG 5 câu hỏi trắc nghiệm khách quan (4 đáp án A, B, C, D, chỉ có 1 đáp án đúng duy nhất) bằng tiếng Việt rõ ràng, chính xác về mặt toán học và lập trình C++.
Chủ đề bắt buộc: Số nguyên tố (định nghĩa, trường hợp n < 2, tối ưu duyệt đến căn bậc hai, lỗi i < sqrt(n) với số chính phương, tránh tràn số 1LL * i * i <= n, phân tích thừa số nguyên tố) và Vòng lặp C++ (for, while, do-while, break, continue, vòng lặp lồng nhau, đọc kết quả đoạn mã ngắn).
Yêu cầu chất lượng:
- 5 câu hỏi phải đa dạng góc độ (lý thuyết, tìm lỗi sai, đọc hiểu kết quả chạy đoạn mã C++ ngắn, tối ưu độ phức tạp), không trùng lặp ý.
- Nếu câu hỏi có đoạn mã C++ ngắn (3–8 dòng), đặt mã sạch vào trường codeSnippet (không bọc dấu \`\`\`); nếu không có mã thì để chuỗi rỗng "".
- Bắt buộc tự kiểm tra kỹ từng phép tính và từng vòng lặp để đáp án correctAnswer ("A", "B", "C", hoặc "D") chính xác 100% và explanation giải thích mạch lạc, dễ hiểu cho sinh viên năm nhất.`;

// Lược đồ JSON chuẩn hóa cho bộ 5 câu trắc nghiệm A/B/C/D
const QUIZ_GENERATOR_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    questions: {
      type: Type.ARRAY,
      description: 'Danh sách đúng 5 câu hỏi trắc nghiệm C++.',
      items: {
        type: Type.OBJECT,
        properties: {
          question: {
            type: Type.STRING,
            description: 'Nội dung câu hỏi bằng tiếng Việt.',
          },
          codeSnippet: {
            type: Type.STRING,
            description: 'Đoạn mã C++ ngắn minh họa (nếu có), để chuỗi rỗng nếu không cần.',
          },
          optionA: { type: Type.STRING, description: 'Nội dung phương án A (không ghi tiền tố A.).' },
          optionB: { type: Type.STRING, description: 'Nội dung phương án B (không ghi tiền tố B.).' },
          optionC: { type: Type.STRING, description: 'Nội dung phương án C (không ghi tiền tố C.).' },
          optionD: { type: Type.STRING, description: 'Nội dung phương án D (không ghi tiền tố D.).' },
          correctAnswer: {
            type: Type.STRING,
            description: 'Ký tự đáp án đúng duy nhất: "A", "B", "C", hoặc "D".',
          },
          explanation: {
            type: Type.STRING,
            description: 'Giải thích chi tiết bằng tiếng Việt vì sao đáp án đó đúng.',
          },
        },
        required: [
          'question',
          'codeSnippet',
          'optionA',
          'optionB',
          'optionC',
          'optionD',
          'correctAnswer',
          'explanation',
        ],
      },
    },
  },
  required: ['questions'],
};

// Kiểu dữ liệu cho từng lượt tin nhắn trong lịch sử hội thoại gửi từ giao diện lên máy chủ
interface IncomingChatTurn {
  role: 'user' | 'model'; // Vai trò: 'user' là người học, 'model' là Sinh viên AI
  text: string; // Nội dung tin nhắn
}

// Kiểu dữ liệu kết quả phân tích mã C++ sau khi chuẩn hóa ở phía máy chủ
interface ServerCodeAnalysisResult {
  isCppCode: boolean;
  nonCppMessage: string;
  suggestedCppCode: string;
  summary: string;
  lineExplanations: Array<{
    lineRef: string;
    codeSnippet: string;
    explanation: string;
  }>;
  hasErrors: boolean;
  errors: Array<{
    lineRef: string;
    errorTitle: string;
    reason: string;
    fixGuidance: string;
  }>;
}

/*
 * Hàm khởi tạo đối tượng khách hàng Gemini (GoogleGenAI) ở phía máy chủ.
 * Đọc khóa bí mật trực tiếp từ process.env.GEMINI_API_KEY để bảo vệ khóa khỏi trình duyệt.
 */
function createGeminiClient(): GoogleGenAI {
  // Đọc API Key từ biến môi trường của máy chủ (tuyệt đối không viết cứng trong code)
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  // Nếu máy chủ chưa có GEMINI_API_KEY thì báo lỗi rõ ràng để xử lý ở tầng catch
  if (!apiKey) {
    throw new Error('MISSING_GEMINI_API_KEY');
  }

  // Khởi tạo SDK @google/genai với tham số đặt tên { apiKey } và tiêu đề User-Agent chuẩn
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

/*
 * Hàm kiểm tra và chuẩn hóa mảng lịch sử hội thoại từ yêu cầu người dùng.
 * Mục tiêu: đảm bảo dữ liệu hợp lệ, loại bỏ tin nhắn rỗng và bắt đầu bằng vai trò 'user' theo chuẩn Gemini.
 */
function sanitizeChatHistory(rawHistory: unknown): IncomingChatTurn[] {
  if (!Array.isArray(rawHistory)) {
    return [];
  }

  // Lọc các phần tử có vai trò hợp lệ ('user' hoặc 'model') và nội dung chữ không rỗng
  const validTurns: IncomingChatTurn[] = [];
  for (const item of rawHistory) {
    if (
      item &&
      typeof item === 'object' &&
      'role' in item &&
      'text' in item &&
      (item.role === 'user' || item.role === 'model') &&
      typeof item.text === 'string'
    ) {
      const trimmedText = item.text.trim();
      if (trimmedText.length > 0) {
        validTurns.push({
          role: item.role,
          // Giới hạn độ dài mỗi tin nhắn để tránh gửi dữ liệu quá lớn gây lỗi
          text: trimmedText.slice(0, 8000),
        });
      }
    }
  }

  // Giữ tối đa 30 lượt trò chuyện gần nhất để giữ ngữ cảnh mượt mà và tiết kiệm tài nguyên
  const recentTurns = validTurns.slice(-30);

  // Tìm vị trí tin nhắn đầu tiên của người học ('user') vì Gemini yêu cầu hội thoại bắt đầu từ 'user'
  const firstUserIndex = recentTurns.findIndex((turn) => turn.role === 'user');
  if (firstUserIndex === -1) {
    return [];
  }

  return recentTurns.slice(firstUserIndex);
}

/*
 * Hàm kiểm tra xem lỗi trả về từ Gemini có phải lỗi tạm thời (quá tải 503, hết thời gian chờ, mạng chập chờn...)
 * hay không để máy chủ tự động thử lại hoặc chuyển sang mô hình Flash dự phòng.
 */
function isRetryableGeminiError(error: unknown): boolean {
  if (error instanceof SyntaxError) {
    return true;
  }

  const lowerMessage = (error instanceof Error ? error.message : String(error ?? '')).toLowerCase();
  return (
    lowerMessage.includes('503') ||
    lowerMessage.includes('unavailable') ||
    lowerMessage.includes('high demand') ||
    lowerMessage.includes('429') ||
    lowerMessage.includes('resource_exhausted') ||
    lowerMessage.includes('404') ||
    lowerMessage.includes('not_found') ||
    lowerMessage.includes('fetch failed') ||
    lowerMessage.includes('network') ||
    lowerMessage.includes('timeout') ||
    lowerMessage.includes('request_timeout') ||
    lowerMessage.includes('aborted') ||
    lowerMessage.includes('econnreset') ||
    lowerMessage.includes('etimedout') ||
    lowerMessage.includes('empty_model_response')
  );
}

/*
 * Hàm tạm dừng ngắn (tính bằng mili-giây) giữa các lần tự động thử lại khi mô hình quá tải tạm thời.
 */
function delayMs(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

/*
 * Hàm bọc giới hạn thời gian cho mỗi lượt gọi Gemini API để tránh tình trạng một mô hình bị treo quá lâu.
 */
async function withTimeout<T>(promise: Promise<T>, timeoutMs: number, label: string): Promise<T> {
  let timerId: ReturnType<typeof setTimeout> | undefined;

  const timeoutPromise = new Promise<never>((_resolve, reject) => {
    timerId = setTimeout(() => {
      reject(new Error(`REQUEST_TIMEOUT: ${label} vượt quá ${timeoutMs}ms`));
    }, timeoutMs);
  });

  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timerId !== undefined) {
      clearTimeout(timerId);
    }
  }
}

/*
 * Hàm trích xuất thông tin lỗi ngắn gọn phục vụ log máy chủ (tuyệt đối không ghi thông tin nhạy cảm).
 */
function summarizeErrorForServerLog(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error ?? 'Unknown error');
  return raw.replace(/\s+/g, ' ').slice(0, 260);
}

/*
 * Hàm gọi Gemini API có cơ chế tự động thử lại, giới hạn thời gian và chuyển mô hình dự phòng khi gặp quá tải 503.
 * Mọi lần gọi đều gắn cố định SYSTEM_INSTRUCTIONS của Sinh viên AI.
 */
async function generateStudentAiReply(
  ai: GoogleGenAI,
  contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }>,
): Promise<string> {
  let lastError: unknown = null;

  for (let index = 0; index < GEMINI_FLASH_ATTEMPTS.length; index += 1) {
    const attempt = GEMINI_FLASH_ATTEMPTS[index];
    const startedAt = Date.now();

    try {
      // Đợi một khoảng ngắn trước khi thử lại nếu lượt trước gặp lỗi tạm thời
      if (attempt.waitBeforeMs > 0) {
        await delayMs(attempt.waitBeforeMs);
      }

      // Gọi mô hình Gemini dòng Flash kèm System Instructions cố định trong config
      const response = await withTimeout(
        ai.models.generateContent({
          model: attempt.model,
          contents,
          config: attempt.useLowThinking
            ? {
                systemInstruction: SYSTEM_INSTRUCTIONS,
                thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              }
            : {
                systemInstruction: SYSTEM_INSTRUCTIONS,
              },
        }),
        attempt.timeoutMs,
        attempt.model,
      );

      // Lấy văn bản trả lời từ thuộc tính .text (lưu ý: .text là thuộc tính, không phải hàm .text())
      const replyText = response.text?.trim();
      if (replyText) {
        if (index > 0) {
          console.log(
            `[/api/chat] Thành công ở lượt ${index + 1} với mô hình ${attempt.model} (${Date.now() - startedAt}ms).`,
          );
        }
        return replyText;
      }

      lastError = new Error('EMPTY_MODEL_RESPONSE');
      console.warn(
        `[/api/chat] Lượt ${index + 1} (${attempt.model}) trả về nội dung trống sau ${Date.now() - startedAt}ms.`,
      );
    } catch (error: unknown) {
      lastError = error;
      console.error(
        `[/api/chat] Lượt ${index + 1} (${attempt.model}) thất bại sau ${Date.now() - startedAt}ms: ${summarizeErrorForServerLog(error)}`,
      );

      // Nếu không phải lỗi tạm thời (ví dụ sai API Key 401/403) thì dừng ngay, không cần thử lại
      if (!isRetryableGeminiError(error)) {
        throw error;
      }
    }
  }

  throw lastError ?? new Error('GEMINI_ALL_ATTEMPTS_FAILED');
}

/*
 * Hàm gắn số dòng (1 | ..., 2 | ...) trước khi gửi mã cho Gemini
 * giúp mô hình chỉ chính xác dòng lỗi và giải thích từng dòng khớp với trình soạn thảo.
 */
function formatCodeWithLineNumbers(rawCode: string): string {
  return rawCode
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line, index) => `${index + 1} | ${line}`)
    .join('\n');
}

/*
 * Hàm đọc và kiểm tra tính toàn vẹn của chuỗi JSON kết quả phân tích mã C++ trả về từ Gemini.
 */
function parseCodeAnalysisJson(rawText: string): ServerCodeAnalysisResult {
  // Loại bỏ cặp dấu ```json ... ``` nếu mô hình vô tình bọc thêm
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  const parsed = JSON.parse(cleaned) as Partial<ServerCodeAnalysisResult>;
  const isCppCode = Boolean(parsed.isCppCode);

  const lineExplanations = Array.isArray(parsed.lineExplanations)
    ? parsed.lineExplanations
        .filter((item) => item && typeof item === 'object')
        .map((item) => ({
          lineRef: typeof item.lineRef === 'string' ? item.lineRef.trim() : '',
          codeSnippet: typeof item.codeSnippet === 'string' ? item.codeSnippet.trim() : '',
          explanation: typeof item.explanation === 'string' ? item.explanation.trim() : '',
        }))
        .filter((item) => item.explanation.length > 0)
    : [];

  const errors = Array.isArray(parsed.errors)
    ? parsed.errors
        .filter((item) => item && typeof item === 'object')
        .map((item) => ({
          lineRef: typeof item.lineRef === 'string' ? item.lineRef.trim() : 'Chưa rõ dòng',
          errorTitle: typeof item.errorTitle === 'string' ? item.errorTitle.trim() : 'Lỗi cần chú ý',
          reason: typeof item.reason === 'string' ? item.reason.trim() : '',
          fixGuidance: typeof item.fixGuidance === 'string' ? item.fixGuidance.trim() : '',
        }))
        .filter((item) => item.reason.length > 0 || item.fixGuidance.length > 0)
    : [];

  return {
    isCppCode,
    nonCppMessage:
      typeof parsed.nonCppMessage === 'string' ? parsed.nonCppMessage.trim() : '',
    suggestedCppCode:
      typeof parsed.suggestedCppCode === 'string' ? parsed.suggestedCppCode.trim() : '',
    summary: typeof parsed.summary === 'string' ? parsed.summary.trim() : '',
    lineExplanations,
    hasErrors: isCppCode ? Boolean(parsed.hasErrors) && errors.length > 0 : false,
    errors: isCppCode ? errors : [],
  };
}

/*
 * Hàm gọi Gemini API để phân tích và sửa lỗi đoạn mã C++ có tự động thử lại, giới hạn thời gian và dự phòng mô hình.
 * Trả về cấu trúc JSON chuẩn hóa gồm 3 phần hoặc thông báo nhắc nhở nếu đầu vào không phải mã C++.
 */
async function generateCppCodeAnalysis(
  ai: GoogleGenAI,
  rawCode: string,
): Promise<ServerCodeAnalysisResult> {
  const numberedCode = formatCodeWithLineNumbers(rawCode);
  const userPrompt = `Hãy kiểm tra và phân tích nội dung người học dán dưới đây (đã được đánh số dòng):\n\n${numberedCode}`;

  let lastError: unknown = null;

  for (let index = 0; index < GEMINI_FLASH_ATTEMPTS.length; index += 1) {
    const attempt = GEMINI_FLASH_ATTEMPTS[index];
    const startedAt = Date.now();

    try {
      if (attempt.waitBeforeMs > 0) {
        await delayMs(attempt.waitBeforeMs);
      }

      const response = await withTimeout(
        ai.models.generateContent({
          model: attempt.model,
          contents: userPrompt,
          config: attempt.useLowThinking
            ? {
                systemInstruction: CODE_EXPLAINER_SYSTEM_INSTRUCTIONS,
                responseMimeType: 'application/json',
                responseSchema: CODE_ANALYSIS_RESPONSE_SCHEMA,
                thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              }
            : {
                systemInstruction: CODE_EXPLAINER_SYSTEM_INSTRUCTIONS,
                responseMimeType: 'application/json',
                responseSchema: CODE_ANALYSIS_RESPONSE_SCHEMA,
              },
        }),
        attempt.timeoutMs,
        attempt.model,
      );

      const responseText = response.text?.trim();
      if (responseText) {
        const parsedResult = parseCodeAnalysisJson(responseText);
        if (index > 0) {
          console.log(
            `[/api/analyze-code] Thành công ở lượt ${index + 1} với mô hình ${attempt.model} (${Date.now() - startedAt}ms).`,
          );
        }
        return parsedResult;
      }

      lastError = new Error('EMPTY_MODEL_RESPONSE');
      console.warn(
        `[/api/analyze-code] Lượt ${index + 1} (${attempt.model}) trả về nội dung trống sau ${Date.now() - startedAt}ms.`,
      );
    } catch (error: unknown) {
      lastError = error;
      console.error(
        `[/api/analyze-code] Lượt ${index + 1} (${attempt.model}) thất bại sau ${Date.now() - startedAt}ms: ${summarizeErrorForServerLog(error)}`,
      );

      // Nếu không phải lỗi tạm thời (ví dụ sai API Key 401/403) thì dừng ngay
      if (!isRetryableGeminiError(error)) {
        throw error;
      }
    }
  }

  throw lastError ?? new Error('GEMINI_CODE_ANALYSIS_FAILED');
}

// Kiểu dữ liệu bài tập gửi lên máy chủ để AI nhận xét sát đề bài
interface IncomingExerciseContext {
  title: string;
  statement: string;
  inputSpec: string;
  outputSpec: string;
  samples: Array<{ input: string; output: string; note?: string }>;
}

// Kiểu dữ liệu kết quả nhận xét bài tập sau khi chuẩn hóa ở phía máy chủ
interface ServerExerciseReviewResult {
  isCppCode: boolean;
  verdict: 'correct' | 'needs_improvement' | 'not_cpp';
  summary: string;
  strengths: string[];
  issues: Array<{
    lineRef: string;
    title: string;
    detail: string;
    fixHint: string;
  }>;
  nextSteps: string[];
}

// Kiểu dữ liệu câu hỏi trắc nghiệm chuẩn hóa trả về cho trang Kiểm tra kiến thức
interface ServerQuizQuestion {
  id: string;
  question: string;
  codeSnippet?: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  correctAnswer: 'A' | 'B' | 'C' | 'D';
  explanation: string;
}

/*
 * Hàm làm sạch chuỗi JSON có thể bị mô hình bọc thêm cặp dấu ```json ... ```.
 */
function stripMarkdownJsonFence(rawText: string): string {
  return rawText
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

/*
 * Hàm đọc và chuẩn hóa kết quả JSON nhận xét bài tập C++ từ Gemini.
 */
function parseExerciseReviewJson(rawText: string): ServerExerciseReviewResult {
  const parsed = JSON.parse(stripMarkdownJsonFence(rawText)) as Partial<ServerExerciseReviewResult>;
  const isCppCode = Boolean(parsed.isCppCode);

  const rawVerdict = typeof parsed.verdict === 'string' ? parsed.verdict.trim() : '';
  let verdict: 'correct' | 'needs_improvement' | 'not_cpp' = 'needs_improvement';
  if (!isCppCode || rawVerdict === 'not_cpp') {
    verdict = 'not_cpp';
  } else if (rawVerdict === 'correct') {
    verdict = 'correct';
  }

  const strengths = Array.isArray(parsed.strengths)
    ? parsed.strengths
        .filter((item): item is string => typeof item === 'string')
        .map((item) => item.trim())
        .filter((item) => item.length > 0)
    : [];

  const issues = Array.isArray(parsed.issues)
    ? parsed.issues
        .filter((item) => item && typeof item === 'object')
        .map((item) => ({
          lineRef: typeof item.lineRef === 'string' && item.lineRef.trim() ? item.lineRef.trim() : 'Chung',
          title: typeof item.title === 'string' && item.title.trim() ? item.title.trim() : 'Điểm cần chỉnh sửa',
          detail: typeof item.detail === 'string' ? item.detail.trim() : '',
          fixHint: typeof item.fixHint === 'string' ? item.fixHint.trim() : '',
        }))
        .filter((item) => item.detail.length > 0 || item.fixHint.length > 0)
    : [];

  const nextSteps = Array.isArray(parsed.nextSteps)
    ? parsed.nextSteps
        .filter((item): item is string => typeof item === 'string')
        .map((item) => item.trim())
        .filter((item) => item.length > 0)
    : [];

  return {
    isCppCode,
    verdict: isCppCode && issues.length > 0 && verdict === 'correct' ? 'needs_improvement' : verdict,
    summary:
      typeof parsed.summary === 'string' && parsed.summary.trim()
        ? parsed.summary.trim()
        : isCppCode
          ? 'Mình đã xem qua đoạn mã C++ của bạn, hãy xem chi tiết nhận xét bên dưới nhé.'
          : 'Nội dung bạn gửi chưa phải mã nguồn C++. Bạn hãy dán đoạn mã C++ bài làm của mình để mình góp ý nhé.',
    strengths,
    issues: isCppCode ? issues : [],
    nextSteps,
  };
}

/*
 * Hàm gọi Gemini nhận xét bài làm C++ của sinh viên dựa trên đề bài cụ thể,
 * dùng chung chuỗi mô hình Flash và cơ chế tự động thử lại/dự phòng.
 */
async function generateExerciseReview(
  ai: GoogleGenAI,
  exercise: IncomingExerciseContext,
  rawCode: string,
): Promise<ServerExerciseReviewResult> {
  const numberedCode = formatCodeWithLineNumbers(rawCode);
  const formattedSamples = exercise.samples
    .slice(0, 4)
    .map(
      (sample, idx) =>
        `Ví dụ ${idx + 1}:\n- Input: ${sample.input}\n- Output: ${sample.output}${sample.note ? `\n- Ghi chú: ${sample.note}` : ''}`,
    )
    .join('\n');

  const userPrompt = `Thông tin bài tập C++:
- Tên bài: ${exercise.title}
- Đề bài: ${exercise.statement}
- Dữ liệu vào: ${exercise.inputSpec}
- Dữ liệu ra: ${exercise.outputSpec}
${formattedSamples ? `- Ví dụ mẫu:\n${formattedSamples}` : ''}

Đoạn mã C++ bài làm của sinh viên (đã đánh số dòng):
${numberedCode}

Hãy nhận xét bài làm trên, chỉ ra lỗi hoặc trường hợp biên còn thiếu và gợi ý cách tự sửa ngắn gọn (tuyệt đối không viết lại code giải sẵn).`;

  let lastError: unknown = null;

  for (let index = 0; index < GEMINI_FLASH_ATTEMPTS.length; index += 1) {
    const attempt = GEMINI_FLASH_ATTEMPTS[index];
    const startedAt = Date.now();

    try {
      if (attempt.waitBeforeMs > 0) {
        await delayMs(attempt.waitBeforeMs);
      }

      const response = await withTimeout(
        ai.models.generateContent({
          model: attempt.model,
          contents: userPrompt,
          config: attempt.useLowThinking
            ? {
                systemInstruction: EXERCISE_REVIEW_SYSTEM_INSTRUCTIONS,
                responseMimeType: 'application/json',
                responseSchema: EXERCISE_REVIEW_RESPONSE_SCHEMA,
                thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              }
            : {
                systemInstruction: EXERCISE_REVIEW_SYSTEM_INSTRUCTIONS,
                responseMimeType: 'application/json',
                responseSchema: EXERCISE_REVIEW_RESPONSE_SCHEMA,
              },
        }),
        attempt.timeoutMs,
        attempt.model,
      );

      const responseText = response.text?.trim();
      if (responseText) {
        const parsedResult = parseExerciseReviewJson(responseText);
        if (index > 0) {
          console.log(
            `[/api/review-exercise] Thành công ở lượt ${index + 1} với mô hình ${attempt.model} (${Date.now() - startedAt}ms).`,
          );
        }
        return parsedResult;
      }

      lastError = new Error('EMPTY_MODEL_RESPONSE');
      console.warn(
        `[/api/review-exercise] Lượt ${index + 1} (${attempt.model}) trả về nội dung trống sau ${Date.now() - startedAt}ms.`,
      );
    } catch (error: unknown) {
      lastError = error;
      console.error(
        `[/api/review-exercise] Lượt ${index + 1} (${attempt.model}) thất bại sau ${Date.now() - startedAt}ms: ${summarizeErrorForServerLog(error)}`,
      );

      if (!isRetryableGeminiError(error)) {
        throw error;
      }
    }
  }

  throw lastError ?? new Error('GEMINI_EXERCISE_REVIEW_FAILED');
}

/*
 * Hàm kiểm tra và chuẩn hóa 5 câu hỏi trắc nghiệm trả về từ Gemini.
 * Bắt buộc có đủ 5 câu hợp lệ với 4 phương án A/B/C/D và đáp án đúng hợp lệ.
 */
function parseGeneratedQuizJson(rawText: string): ServerQuizQuestion[] {
  const parsed = JSON.parse(stripMarkdownJsonFence(rawText)) as {
    questions?: Array<{
      question?: unknown;
      codeSnippet?: unknown;
      optionA?: unknown;
      optionB?: unknown;
      optionC?: unknown;
      optionD?: unknown;
      correctAnswer?: unknown;
      explanation?: unknown;
    }>;
  };

  if (!Array.isArray(parsed.questions)) {
    throw new SyntaxError('INVALID_QUIZ_ARRAY');
  }

  const normalized: ServerQuizQuestion[] = [];
  const validKeys = new Set(['A', 'B', 'C', 'D']);
  const stamp = Date.now();

  for (const item of parsed.questions) {
    if (!item || typeof item !== 'object') continue;

    const question = typeof item.question === 'string' ? item.question.trim() : '';
    const optionA = typeof item.optionA === 'string' ? item.optionA.trim().replace(/^A[.):\s]+/i, '') : '';
    const optionB = typeof item.optionB === 'string' ? item.optionB.trim().replace(/^B[.):\s]+/i, '') : '';
    const optionC = typeof item.optionC === 'string' ? item.optionC.trim().replace(/^C[.):\s]+/i, '') : '';
    const optionD = typeof item.optionD === 'string' ? item.optionD.trim().replace(/^D[.):\s]+/i, '') : '';
    const rawAnswer =
      typeof item.correctAnswer === 'string' ? item.correctAnswer.trim().toUpperCase().slice(0, 1) : '';
    const explanation = typeof item.explanation === 'string' ? item.explanation.trim() : '';
    const rawCode =
      typeof item.codeSnippet === 'string'
        ? item.codeSnippet
            .trim()
            .replace(/^```cpp\s*/i, '')
            .replace(/^```\s*/i, '')
            .replace(/\s*```$/i, '')
            .trim()
        : '';

    if (
      question &&
      optionA &&
      optionB &&
      optionC &&
      optionD &&
      validKeys.has(rawAnswer) &&
      explanation
    ) {
      normalized.push({
        id: `ai-q-${stamp}-${normalized.length + 1}`,
        question,
        ...(rawCode ? { codeSnippet: rawCode } : {}),
        options: {
          A: optionA,
          B: optionB,
          C: optionC,
          D: optionD,
        },
        correctAnswer: rawAnswer as 'A' | 'B' | 'C' | 'D',
        explanation,
      });
    }
  }

  if (normalized.length < 5) {
    throw new SyntaxError(`INCOMPLETE_QUIZ_COUNT_${normalized.length}`);
  }

  return normalized.slice(0, 5);
}

/*
 * Hàm gọi Gemini tạo bộ 5 câu trắc nghiệm mới về Số nguyên tố và Vòng lặp C++,
 * dùng chung chuỗi mô hình Flash và cơ chế tự động thử lại/dự phòng.
 */
async function generateCppQuiz(ai: GoogleGenAI): Promise<ServerQuizQuestion[]> {
  const randomSeedNote = Math.floor(Math.random() * 100000);
  const userPrompt = `Hãy tạo một bộ đề kiểm tra mới gồm ĐÚNG 5 câu trắc nghiệm A/B/C/D về Số nguyên tố và Vòng lặp C++ cho sinh viên năm nhất (mã phiên tạo đề #${randomSeedNote} để câu hỏi phong phú và mới mẻ). Trong 5 câu nên có ít nhất 1–2 câu kèm đoạn mã C++ ngắn để rèn kỹ năng đọc hiểu vòng lặp và phát hiện lỗi số nguyên tố.`;

  let lastError: unknown = null;

  for (let index = 0; index < GEMINI_FLASH_ATTEMPTS.length; index += 1) {
    const attempt = GEMINI_FLASH_ATTEMPTS[index];
    const startedAt = Date.now();

    try {
      if (attempt.waitBeforeMs > 0) {
        await delayMs(attempt.waitBeforeMs);
      }

      const response = await withTimeout(
        ai.models.generateContent({
          model: attempt.model,
          contents: userPrompt,
          config: attempt.useLowThinking
            ? {
                systemInstruction: QUIZ_GENERATOR_SYSTEM_INSTRUCTIONS,
                responseMimeType: 'application/json',
                responseSchema: QUIZ_GENERATOR_RESPONSE_SCHEMA,
                thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              }
            : {
                systemInstruction: QUIZ_GENERATOR_SYSTEM_INSTRUCTIONS,
                responseMimeType: 'application/json',
                responseSchema: QUIZ_GENERATOR_RESPONSE_SCHEMA,
              },
        }),
        attempt.timeoutMs,
        attempt.model,
      );

      const responseText = response.text?.trim();
      if (responseText) {
        const questions = parseGeneratedQuizJson(responseText);
        if (index > 0) {
          console.log(
            `[/api/generate-quiz] Thành công ở lượt ${index + 1} với mô hình ${attempt.model} (${Date.now() - startedAt}ms).`,
          );
        }
        return questions;
      }

      lastError = new Error('EMPTY_MODEL_RESPONSE');
      console.warn(
        `[/api/generate-quiz] Lượt ${index + 1} (${attempt.model}) trả về nội dung trống sau ${Date.now() - startedAt}ms.`,
      );
    } catch (error: unknown) {
      lastError = error;
      console.error(
        `[/api/generate-quiz] Lượt ${index + 1} (${attempt.model}) thất bại sau ${Date.now() - startedAt}ms: ${summarizeErrorForServerLog(error)}`,
      );

      if (!isRetryableGeminiError(error)) {
        throw error;
      }
    }
  }

  throw lastError ?? new Error('GEMINI_QUIZ_GENERATION_FAILED');
}

/*
 * Hàm chuyển đổi lỗi kỹ thuật khi gọi Gemini API thành thông báo tiếng Việt dễ hiểu cho sinh viên.
 */
function mapGeminiErrorToVietnamese(error: unknown): { status: number; message: string } {
  const rawMessage = error instanceof Error ? error.message : String(error ?? '');
  const lowerMessage = rawMessage.toLowerCase();

  // Trường hợp chưa cấu hình biến môi trường GEMINI_API_KEY trên máy chủ
  if (rawMessage === 'MISSING_GEMINI_API_KEY') {
    return {
      status: 500,
      message:
        'Máy chủ chưa đọc được GEMINI_API_KEY. Vui lòng kiểm tra mục Secrets rồi thử gửi lại nhé.',
    };
  }

  // Trường hợp khóa API không hợp lệ hoặc không có quyền truy cập (400 / 401 / 403)
  if (
    lowerMessage.includes('api_key_invalid') ||
    lowerMessage.includes('permission_denied') ||
    lowerMessage.includes('401') ||
    lowerMessage.includes('403')
  ) {
    return {
      status: 403,
      message:
        'Khóa kết nối Gemini API không hợp lệ hoặc chưa được cấp quyền. Vui lòng kiểm tra lại GEMINI_API_KEY trong mục Secrets.',
    };
  }

  // Trường hợp mô hình đang quá tải tạm thời (503 UNAVAILABLE / high demand)
  if (
    lowerMessage.includes('503') ||
    lowerMessage.includes('unavailable') ||
    lowerMessage.includes('high demand')
  ) {
    return {
      status: 503,
      message:
        'Hệ thống Gemini đang có lượng truy cập cao tạm thời (lỗi 503). Bạn đợi vài giây rồi bấm "Thử gửi lại" nhé.',
    };
  }

  // Trường hợp vượt giới hạn lượt gọi tạm thời (429 RESOURCE_EXHAUSTED)
  if (lowerMessage.includes('resource_exhausted') || lowerMessage.includes('429')) {
    return {
      status: 429,
      message:
        'Sinh viên AI đang tạm chạm giới hạn lượt hỏi (lỗi 429). Bạn đợi vài giây rồi bấm "Thử gửi lại" nhé.',
    };
  }

  // Trường hợp tên mô hình không tồn tại (404 NOT_FOUND)
  if (lowerMessage.includes('404') || lowerMessage.includes('not_found')) {
    return {
      status: 502,
      message:
        'Mô hình Gemini cấu hình trên máy chủ tạm thời không khả dụng (lỗi 404). Vui lòng thử lại sau giây lát.',
    };
  }

  // Trường hợp mô hình phản hồi vượt quá thời gian chờ cho phép
  if (lowerMessage.includes('request_timeout') || lowerMessage.includes('timeout')) {
    return {
      status: 504,
      message:
        'Hệ thống Gemini phản hồi chậm hơn dự kiến. Bạn vui lòng bấm "Thử gửi lại" sau vài giây nhé.',
    };
  }

  // Trường hợp lỗi kết nối mạng hoặc dịch vụ tạm thời gián đoạn
  if (lowerMessage.includes('fetch failed') || lowerMessage.includes('network')) {
    return {
      status: 503,
      message:
        'Không thể kết nối tới dịch vụ AI lúc này. Bạn hãy kiểm tra mạng và bấm "Thử gửi lại" nhé.',
    };
  }

  // Lỗi chung khác từ phía máy chủ hoặc mô hình AI
  return {
    status: 500,
    message:
      'Đã xảy ra sự cố khi Sinh viên AI xử lý câu hỏi. Bạn vui lòng bấm "Thử gửi lại" sau giây lát nhé.',
  };
}

/*
 * Hàm đăng ký các đường dẫn API (/api/*) trên máy chủ Express.
 */
function registerApiRoutes(app: express.Express): void {
  // Route kiểm tra trạng thái hoạt động của máy chủ
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      service: 'AI STUDENT Server',
      message: 'Máy chủ AI STUDENT đang hoạt động bình thường.',
    });
  });

  // Route chính của Phòng chat AI: nhận lịch sử hội thoại và gọi Gemini API ở phía máy chủ
  app.post('/api/chat', async (req: Request, res: Response) => {
    // Bước 1: Kiểm tra và làm sạch lịch sử hội thoại gửi lên từ trình duyệt
    const history = sanitizeChatHistory(req.body?.history);

    if (history.length === 0) {
      res.status(400).json({
        error: 'Nội dung tin nhắn không hợp lệ hoặc đang để trống. Bạn hãy nhập câu hỏi C++ nhé.',
      });
      return;
    }

    // Đảm bảo lượt tin nhắn cuối cùng trong lịch sử là câu hỏi mới nhất của người học
    if (history[history.length - 1].role !== 'user') {
      res.status(400).json({
        error: 'Lượt tin nhắn cuối cùng phải đến từ người học.',
      });
      return;
    }

    try {
      // Bước 2: Khởi tạo Gemini client bằng khóa đọc từ process.env.GEMINI_API_KEY
      const ai = createGeminiClient();

      // Bước 3: Chuyển đổi lịch sử hội thoại sang định dạng Content mà Gemini SDK yêu cầu
      const contents = history.map((turn) => ({
        role: turn.role,
        parts: [{ text: turn.text }],
      }));

      // Bước 4: Gọi mô hình Gemini dòng Flash có tự động thử lại/dự phòng kèm System Instructions cố định
      const replyText = await generateStudentAiReply(ai, contents);

      // Bước 5: Trả câu trả lời thành công về cho giao diện Phòng chat AI
      res.json({
        reply: replyText,
      });
    } catch (error: unknown) {
      // Ghi log chi tiết ở máy chủ để nhóm dễ kiểm tra lỗi (không gửi chi tiết nhạy cảm ra trình duyệt)
      console.error('Lỗi khi gọi Gemini API tại /api/chat:', error);

      // Chuyển lỗi sang thông báo tiếng Việt thân thiện cho người học
      const friendlyError = mapGeminiErrorToVietnamese(error);
      res.status(friendlyError.status).json({
        error: friendlyError.message,
      });
    }
  });

  // Route cho Trang 2 ("Giải thích và sửa lỗi mã C++"): phân tích mã C++ qua Gemini ở phía máy chủ
  app.post('/api/analyze-code', async (req: Request, res: Response) => {
    const rawCode = typeof req.body?.code === 'string' ? req.body.code : '';
    const trimmedCode = rawCode.trim();

    // Bước 1: Kiểm tra ô nhập trống
    if (trimmedCode.length === 0) {
      res.status(400).json({
        error: 'Hãy dán mã C++ vào ô trên.',
      });
      return;
    }

    // Bước 2: Giới hạn độ dài an toàn để tránh gửi đoạn văn bản quá lớn làm quá tải API
    if (trimmedCode.length > 12000) {
      res.status(400).json({
        error: 'Đoạn mã quá dài (tối đa 12.000 ký tự). Bạn hãy rút gọn phần cần giải thích rồi thử lại nhé.',
      });
      return;
    }

    try {
      // Bước 3: Khởi tạo Gemini client bằng khóa API trên máy chủ (tuyệt đối không lộ ở trình duyệt)
      const ai = createGeminiClient();

      // Bước 4: Gọi Gemini phân tích đoạn mã C++ và trả về dữ liệu JSON chuẩn hóa 3 phần
      const analysis = await generateCppCodeAnalysis(ai, rawCode);

      res.json({ analysis });
    } catch (error: unknown) {
      console.error('Lỗi khi gọi Gemini API tại /api/analyze-code:', error);

      const friendlyError = mapGeminiErrorToVietnamese(error);
      res.status(friendlyError.status).json({
        error: friendlyError.message,
      });
    }
  });

  // Route cho Trang Bài tập & Kiểm tra (Tab 1): Sinh viên AI nhận xét bài làm C++ (không viết hộ lời giải)
  app.post('/api/review-exercise', async (req: Request, res: Response) => {
    const rawCode = typeof req.body?.code === 'string' ? req.body.code : '';
    const trimmedCode = rawCode.trim();
    const rawExercise = req.body?.exercise;

    if (trimmedCode.length === 0) {
      res.status(400).json({
        error: 'Bạn hãy viết hoặc dán mã C++ bài làm của mình trước khi nhờ AI nhận xét nhé.',
      });
      return;
    }

    if (trimmedCode.length > 12000) {
      res.status(400).json({
        error: 'Đoạn mã quá dài (tối đa 12.000 ký tự). Bạn hãy rút gọn rồi thử gửi lại nhé.',
      });
      return;
    }

    if (
      !rawExercise ||
      typeof rawExercise !== 'object' ||
      typeof rawExercise.title !== 'string' ||
      typeof rawExercise.statement !== 'string'
    ) {
      res.status(400).json({
        error: 'Thiếu thông tin đề bài tập để nhận xét. Bạn hãy chọn lại bài tập và thử lại.',
      });
      return;
    }

    const exerciseContext: IncomingExerciseContext = {
      title: rawExercise.title.trim().slice(0, 200),
      statement: rawExercise.statement.trim().slice(0, 2000),
      inputSpec: typeof rawExercise.inputSpec === 'string' ? rawExercise.inputSpec.trim().slice(0, 600) : '',
      outputSpec: typeof rawExercise.outputSpec === 'string' ? rawExercise.outputSpec.trim().slice(0, 600) : '',
      samples: Array.isArray(rawExercise.samples)
        ? rawExercise.samples
            .filter(
              (item: unknown): item is { input: string; output: string; note?: string } =>
                Boolean(item) &&
                typeof item === 'object' &&
                typeof (item as { input?: unknown }).input === 'string' &&
                typeof (item as { output?: unknown }).output === 'string',
            )
            .slice(0, 4)
        : [],
    };

    try {
      const ai = createGeminiClient();
      const review = await generateExerciseReview(ai, exerciseContext, rawCode);
      res.json({ review });
    } catch (error: unknown) {
      console.error('Lỗi khi gọi Gemini API tại /api/review-exercise:', error);

      const friendlyError = mapGeminiErrorToVietnamese(error);
      res.status(friendlyError.status).json({
        error: friendlyError.message,
      });
    }
  });

  // Route cho Trang Bài tập & Kiểm tra (Tab 2): Gemini tạo 5 câu trắc nghiệm C++ về Số nguyên tố & Vòng lặp
  app.post('/api/generate-quiz', async (_req: Request, res: Response) => {
    try {
      const ai = createGeminiClient();
      const questions = await generateCppQuiz(ai);
      res.json({
        questions,
        source: 'ai',
      });
    } catch (error: unknown) {
      console.error('Lỗi khi gọi Gemini API tại /api/generate-quiz:', error);

      const friendlyError = mapGeminiErrorToVietnamese(error);
      res.status(friendlyError.status).json({
        error: friendlyError.message,
      });
    }
  });
}

/*
 * Hàm khởi động toàn bộ máy chủ Express và gắn kết với giao diện React (Vite).
 */
async function startServer(): Promise<void> {
  const app = express(); // Khởi tạo ứng dụng Express

  // Cho phép máy chủ đọc dữ liệu JSON gửi lên trong phần thân yêu cầu (giới hạn 1MB cho an toàn)
  app.use(express.json({ limit: '1mb' }));

  // Đăng ký các đường dẫn /api/* trước khi xử lý các đường dẫn giao diện
  registerApiRoutes(app);

  // Ở môi trường phát triển, nhúng Vite middleware để chạy chung API và React trên cổng 3000
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');

    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa', // Tự động chuyển các đường dẫn con như /phong-chat-ai về index.html
    });

    app.use(vite.middlewares);
  } else {
    // Ở môi trường triển khai (production), phục vụ tệp tĩnh đã đóng gói trong thư mục dist
    const distPath = path.resolve(rootDirectory, 'dist');
    app.use(express.static(distPath));

    // Dự phòng SPA: mọi đường dẫn trang con đều trả về index.html
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Lắng nghe kết nối tại cổng 3000
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Máy chủ AI STUDENT đang chạy tại http://localhost:${PORT}`);
  });
}

// Khởi chạy máy chủ và xử lý nếu khởi động thất bại
startServer().catch((error: unknown) => {
  console.error('Không thể khởi động máy chủ AI STUDENT:', error);
  process.exit(1);
});
