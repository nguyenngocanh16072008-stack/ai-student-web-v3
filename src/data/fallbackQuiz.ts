/*
 * File này lưu bộ đề trắc nghiệm dự phòng gồm 10 câu hỏi chuẩn về Số nguyên tố và Vòng lặp C++.
 * Khi dịch vụ Gemini gặp sự cố hoặc quá tải, hệ thống sẽ tự động lấy ngẫu nhiên 5 câu từ bộ này
 * để sinh viên luôn có thể làm bài kiểm tra liền mạch.
 */

import type { QuizQuestion } from '../types/practice';

// Bộ 10 câu hỏi trắc nghiệm dự phòng (A/B/C/D) sát chương trình C++ năm nhất
export const FALLBACK_QUIZ_BANK: QuizQuestion[] = [
  {
    id: 'fb-1',
    question: 'Theo định nghĩa toán học dùng trong lập trình C++, phát biểu nào sau đây là ĐÚNG về số nguyên tố?',
    options: {
      A: 'Số nguyên tố là số tự nhiên bất kỳ chỉ chia hết cho 1 và chính nó, bao gồm cả số 1.',
      B: 'Số nguyên tố là số tự nhiên lớn hơn 1 và chỉ có đúng 2 ước nguyên dương là 1 và chính nó.',
      C: 'Mọi số lẻ lớn hơn 1 đều là số nguyên tố.',
      D: 'Số 2 không phải là số nguyên tố vì nó là số chẵn.',
    },
    correctAnswer: 'B',
    explanation:
      'Số nguyên tố phải lớn hơn 1 và có đúng 2 ước dương phân biệt (1 và chính nó). Số 1 chỉ có 1 ước nên không phải số nguyên tố, số 2 là số nguyên tố chẵn duy nhất, còn các số lẻ như 9 hay 15 là hợp số.',
  },
  {
    id: 'fb-2',
    question: 'Khi kiểm tra số nguyên tố bằng vòng lặp tối ưu, điều kiện nào dưới đây chạy sai với các số chính phương như 4, 9, 25?',
    codeSnippet: `bool laSoNguyenTo(int n) {
    if (n < 2) return false;
    for (int i = 2; /* điều kiện */; i++) {
        if (n % i == 0) return false;
    }
    return true;
}`,
    options: {
      A: 'i < sqrt(n)',
      B: '1LL * i * i <= n',
      C: 'i <= sqrt(n)',
      D: 'i <= n - 1',
    },
    correctAnswer: 'A',
    explanation:
      'Với điều kiện i < sqrt(n), khi n = 9 thì sqrt(9) = 3 nên vòng lặp chỉ kiểm tra i = 2 rồi dừng mà bỏ sót ước i = 3, dẫn đến kết luận sai rằng 9 là số nguyên tố. Cần dùng dấu <= (tốt nhất là 1LL * i * i <= n).',
  },
  {
    id: 'fb-3',
    question: 'Vì sao trong hàm kiểm tra số nguyên tố C++, người ta thường viết 1LL * i * i <= n thay vì i * i <= n khi n có thể lên tới 10^9?',
    options: {
      A: 'Vì C++ không cho phép nhân hai biến kiểu int với nhau trong vòng lặp for.',
      B: 'Vì viết 1LL giúp vòng lặp tự động bỏ qua các số chẵn.',
      C: 'Vì ép phép nhân sang kiểu long long (64-bit) giúp tránh lỗi tràn số nguyên int 32-bit.',
      D: 'Vì 1LL giúp chương trình không cần khai báo thư viện <iostream>.',
    },
    correctAnswer: 'C',
    explanation:
      'Kiểu int 32-bit chỉ lưu tối đa khoảng 2.14 × 10^9. Khi n gần giới hạn int (hoặc i lớn hơn 46340), phép nhân i * i trên kiểu int sẽ bị tràn số thành giá trị âm gây lặp sai. Nhân với hằng số 1LL ép biểu thức sang kiểu long long 64-bit an toàn.',
  },
  {
    id: 'fb-4',
    question: 'Đoạn mã C++ dưới đây sẽ in ra kết quả gì khi chạy?',
    codeSnippet: `int dem = 0;
for (int i = 1; i <= 10; i++) {
    if (i % 2 == 0) continue;
    dem++;
}
cout << dem;`,
    options: {
      A: '4',
      B: '5',
      C: '6',
      D: '10',
    },
    correctAnswer: 'B',
    explanation:
      'Lệnh continue bỏ qua phần còn lại của lần lặp hiện tại khi i là số chẵn (2, 4, 6, 8, 10) và chuyển ngay sang bước tăng i++. Do đó dem++ chỉ chạy với 5 số lẻ là 1, 3, 5, 7, 9 nên kết quả là 5.',
  },
  {
    id: 'fb-5',
    question: 'Nếu trong hàm kiểm tra số nguyên tố ta quên câu lệnh if (n < 2) return false; và chỉ dùng vòng lặp for (int i = 2; 1LL * i * i <= n; i++), hàm sẽ trả về gì khi n = 1?',
    options: {
      A: 'Trả về false vì 1 không chia hết cho 2.',
      B: 'Bị lỗi biên dịch ngay lập tức.',
      C: 'Vòng lặp chạy vô hạn vì i luôn lớn hơn n.',
      D: 'Trả về true (sai logic) vì điều kiện lặp sai ngay từ đầu nên hàm đi thẳng tới return true.',
    },
    correctAnswer: 'D',
    explanation:
      'Với n = 1, ngay khi bắt đầu vòng lặp thì i = 2 có i * i = 4 <= 1 là sai, nên vòng lặp không chạy lần nào và nhảy xuống dòng return true ở cuối hàm, dẫn đến nhận nhầm 1 (và cả 0, số âm) là số nguyên tố.',
  },
  {
    id: 'fb-6',
    question: 'Vòng lặp nào sau đây là lựa chọn tự nhiên nhất để tách từng chữ số của một số nguyên dương N (tính tổng chữ số hoặc kiểm tra siêu nguyên tố)?',
    options: {
      A: 'Vòng lặp while (n > 0) kết hợp lấy n % 10 và cập nhật n /= 10.',
      B: 'Vòng lặp for (int i = 0; i < n; i++) và cộng dồn i.',
      C: 'Vòng lặp while (n < 0) và nhân n với 10 mỗi bước.',
      D: 'Chỉ dùng câu lệnh if - else mà không cần vòng lặp.',
    },
    correctAnswer: 'A',
    explanation:
      'Vì chưa biết trước N có bao nhiêu chữ số, vòng lặp while (n > 0) rất phù hợp: ở mỗi bước, n % 10 lấy chữ số tận cùng bên phải, còn n /= 10 (chia nguyên cho 10) bỏ chữ số vừa xử lý cho tới khi n về 0.',
  },
  {
    id: 'fb-7',
    question: 'Sự khác biệt quan trọng nhất giữa vòng lặp while và vòng lặp do...while trong C++ là gì?',
    options: {
      A: 'while chỉ dùng cho số nguyên còn do...while dùng cho số thực.',
      B: 'do...while luôn thực hiện thân vòng lặp ít nhất 1 lần trước khi kiểm tra điều kiện.',
      C: 'while không thể dùng lệnh break bên trong thân vòng lặp.',
      D: 'do...while luôn chạy nhanh gấp đôi vòng lặp while.',
    },
    correctAnswer: 'B',
    explanation:
      'Vòng lặp while kiểm tra điều kiện trước nên nếu điều kiện sai ngay từ đầu thì thân vòng lặp không chạy lần nào. Ngược lại, do...while chạy thân vòng lặp trước rồi mới kiểm tra điều kiện ở cuối, nên luôn chạy ít nhất 1 lần.',
  },
  {
    id: 'fb-8',
    question: 'Đoạn mã dưới đây có mục đích đếm số ước dương của n = 12. Kết quả in ra là bao nhiêu?',
    codeSnippet: `int n = 12, dem = 0;
for (int i = 1; i <= n; i++) {
    if (n % i == 0) {
        dem++;
        if (i == 4) break;
    }
}
cout << dem;`,
    options: {
      A: '2',
      B: '3',
      C: '4',
      D: '6',
    },
    correctAnswer: 'C',
    explanation:
      'Các ước dương của 12 theo thứ tự tăng dần là 1, 2, 3, 4, 6, 12. Vòng lặp lần lượt gặp 1 (dem = 1), 2 (dem = 2), 3 (dem = 3), 4 (dem = 4) rồi gặp lệnh break nên thoát vòng lặp ngay lập tức. Kết quả in ra là 4.',
  },
  {
    id: 'fb-9',
    question: 'Khi kiểm tra số nguyên tố n = 1000003 bằng cách duyệt từ 2 đến √n thay vì từ 2 đến n - 1, số lần lặp tối đa giảm từ khoảng 1 triệu lần xuống còn khoảng bao nhiêu lần?',
    options: {
      A: 'Khoảng 500.000 lần',
      B: 'Khoảng 100.000 lần',
      C: 'Khoảng 1.000 lần',
      D: 'Khoảng 100 lần',
    },
    correctAnswer: 'C',
    explanation:
      'Căn bậc hai của 1.000.003 xấp xỉ 1.000 (vì 1000 × 1000 = 1.000.000). Do đó duyệt i từ 2 đến √n chỉ cần tối đa khoảng 999 bước lặp, nhanh hơn hàng nghìn lần so với cách duyệt đến n - 1.',
  },
  {
    id: 'fb-10',
    question: 'Trong thuật toán phân tích một số nguyên dương N thành thừa số nguyên tố (chia dần cho i từ 2 đến √N), nếu sau khi kết thúc vòng lặp mà phần N còn lại vẫn lớn hơn 1 thì giá trị N đó có ý nghĩa gì?',
    options: {
      A: 'Chương trình đã tính sai và cần chạy lại từ đầu.',
      B: 'Phần N còn lại chắc chắn là một thừa số nguyên tố lớn hơn √(N ban đầu) và cần in thêm nó.',
      C: 'Phần N còn lại luôn là một hợp số chẵn.',
      D: 'Có thể bỏ qua phần N còn lại vì không ảnh hưởng đến tích thừa số.',
    },
    correctAnswer: 'B',
    explanation:
      'Một số N chỉ có thể có tối đa một thừa số nguyên tố lớn hơn √N (vì tích hai số lớn hơn √N sẽ lớn hơn N). Ví dụ với N = 14: chia cho 2 còn 7, vòng lặp kết thúc vì 3 * 3 > 7, và số 7 còn lại chính là thừa số nguyên tố cuối cùng.',
  },
];

/*
 * Hàm chọn ngẫu nhiên count câu hỏi không trùng lặp từ bộ đề dự phòng 10 câu
 * theo thuật toán trộn Fisher-Yates chuẩn.
 */
export function pickRandomFallbackQuiz(count = 5): QuizQuestion[] {
  const pool = [...FALLBACK_QUIZ_BANK];

  for (let i = pool.length - 1; i > 0; i -= 1) {
    const randomIndex = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[randomIndex]] = [pool[randomIndex], pool[i]];
  }

  return pool.slice(0, Math.min(count, pool.length)).map((item, idx) => ({
    ...item,
    id: `${item.id}-${Date.now()}-${idx}`,
  }));
}
