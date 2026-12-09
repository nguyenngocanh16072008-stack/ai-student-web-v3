/*
 * File này lưu toàn bộ dữ liệu học thuật của Trang 1 ("Bài học C++ về Số nguyên tố")
 * cùng hàm tính toán số vòng lặp an toàn cho bộ thử nghiệm trực tiếp.
 */

// Kiểu dữ liệu cho mỗi ví dụ minh họa số nguyên tố / không phải số nguyên tố
export interface PrimeExampleItem {
  value: number; // Giá trị con số ví dụ
  reason: string; // Giải thích ngắn gọn vì sao là / không phải số nguyên tố
}

// Kiểu dữ liệu cho từng hàng trong bảng so sánh 2 thuật toán
export interface AlgorithmComparisonRow {
  nLabel: string; // Giá trị n được định dạng đẹp (ví dụ: 100, 1.000.000)
  basicMaxLoops: string; // Số lần lặp tối đa của cách cơ bản (n - 2)
  optimizedMaxLoops: string; // Số lần lặp tối đa của cách tối ưu (floor(sqrt(n)) - 1)
  speedupNote: string; // Nhận xét mức độ giảm số bước lặp
}

// Kiểu dữ liệu cho mỗi lỗi thường gặp của sinh viên năm nhất
export interface CommonMistakeItem {
  number: string; // Số thứ tự mục (01, 02, 03)
  title: string; // Tên lỗi ngắn gọn
  wrongSnippet: string; // Đoạn mã viết sai phổ biến
  whyWrong: string; // Giải thích nguyên nhân gây sai kết quả hoặc lỗi biên dịch
  howToFix: string; // Cách sửa ngắn gọn đúng chuẩn C++
}

// Kiểu kết quả trả về từ hàm phân tích số nguyên tố trực tiếp cho bộ thử nghiệm số n
export interface PrimeSimulationResult {
  n: number; // Số nguyên người học vừa nhập
  isPrime: boolean; // true nếu là số nguyên tố, false nếu không phải
  explanation: string; // Lý giải ngắn gọn bằng tiếng Việt (ví dụ: chia hết cho 3, nhỏ hơn 2...)
  smallestDivisor: number | null; // Ước nhỏ nhất >= 2 làm dừng vòng lặp (nếu có)
  basicActualLoops: number; // Số lần lặp thực tế của thuật toán cơ bản (duyệt 2..n-1)
  optimizedActualLoops: number; // Số lần lặp thực tế của thuật toán tối ưu (duyệt 2..sqrt(n))
  basicWorstCaseLoops: number; // Số lần lặp tối đa khi n là số nguyên tố ở cách cơ bản
  optimizedWorstCaseLoops: number; // Số lần lặp tối đa khi n là số nguyên tố ở cách tối ưu
  sqrtLimit: number; // Giá trị phần nguyên của căn bậc hai của n (floor(sqrt(n)))
}

// Danh sách 5 ví dụ kinh điển là số nguyên tố theo yêu cầu bài học
export const PRIME_EXAMPLES: PrimeExampleItem[] = [
  { value: 2, reason: 'Số nguyên tố nhỏ nhất và là số nguyên tố chẵn duy nhất (ước: 1, 2).' },
  { value: 3, reason: 'Chỉ chia hết cho 1 và 3.' },
  { value: 5, reason: 'Chỉ chia hết cho 1 và 5.' },
  { value: 7, reason: 'Chỉ chia hết cho 1 và 7.' },
  { value: 11, reason: 'Chỉ chia hết cho 1 và 11.' },
];

// Danh sách 4 ví dụ kinh điển KHÔNG phải số nguyên tố theo yêu cầu bài học
export const NON_PRIME_EXAMPLES: PrimeExampleItem[] = [
  { value: 1, reason: 'Không lớn hơn 1 (chỉ có đúng 1 ước là chính nó).' },
  { value: 4, reason: 'Chia hết cho 2 (4 = 2 × 2), có tới 3 ước: 1, 2, 4.' },
  { value: 6, reason: 'Chia hết cho 2 và 3 (6 = 2 × 3).' },
  { value: 9, reason: 'Chia hết cho 3 (9 = 3 × 3), dù là số lẻ.' },
];

// Đoạn mã C++ mẫu cho Thuật toán cơ bản: kiểm tra ước từ 2 đến n - 1
export const BASIC_PRIME_CPP_CODE = `#include <iostream> // Thư viện chuẩn để nhập (cin) và xuất (cout)
using namespace std;

// Hàm kiểm tra số nguyên tố theo cách cơ bản: duyệt từ 2 đến n - 1
bool laSoNguyenToCoBan(int n) {
    if (n < 2) {                // Số nhỏ hơn 2 (như 1, 0, số âm) không phải số nguyên tố
        return false;
    }

    for (int i = 2; i < n; i++) { // Thử lần lượt từng số i từ 2 đến n - 1
        if (n % i == 0) {         // Nếu n chia hết cho i thì n có thêm ước khác 1 và chính nó
            return false;         // Kết luận ngay không phải số nguyên tố
        }
    }

    return true;                // Không có ước nào từ 2 đến n - 1 nên n là số nguyên tố
}

int main() {
    int n;
    cout << "Nhap so nguyen n: ";
    cin >> n;                   // Đọc số n từ bàn phím

    if (laSoNguyenToCoBan(n)) {
        cout << n << " la so nguyen to." << endl;
    } else {
        cout << n << " khong phai so nguyen to." << endl;
    }

    return 0;                   // Kết thúc chương trình thành công
}`;

// Đoạn mã C++ mẫu cho Thuật toán tối ưu: chỉ kiểm tra ước từ 2 đến căn bậc hai của n bằng 1LL * i * i <= n
export const OPTIMIZED_PRIME_CPP_CODE = `#include <iostream> // Thư viện nhập xuất chuẩn (cin, cout)
using namespace std;

// Hàm kiểm tra số nguyên tố tối ưu: chỉ duyệt từ 2 đến căn bậc hai của n
bool laSoNguyenToToiUu(int n) {
    if (n < 2) {                         // Bước kiểm tra điều kiện biên bắt buộc
        return false;
    }

    for (int i = 2; 1LL * i * i <= n; i++) { // Tương đương i <= sqrt(n), dùng 1LL tránh tràn số khi nhân i * i
        if (n % i == 0) {                // Tìm thấy một ước thực sự của n
            return false;                // Dừng sớm ngay lập tức
        }
    }

    return true;                         // Không có ước nào <= sqrt(n), suy ra n là số nguyên tố
}

int main() {
    int n;
    cout << "Nhap so nguyen n: ";
    cin >> n;

    if (laSoNguyenToToiUu(n)) {
        cout << n << " la so nguyen to." << endl;
    } else {
        cout << n << " khong phai so nguyen to." << endl;
    }

    return 0;
}`;

// Bảng so sánh số lần lặp tối đa giữa 2 thuật toán tại n = 100 và n = 1.000.000
export const COMPARISON_ROWS: AlgorithmComparisonRow[] = [
  {
    nLabel: '100',
    basicMaxLoops: '98 lần (i = 2 → 99)',
    optimizedMaxLoops: '9 lần (i = 2 → 10)',
    speedupNote: 'Giảm gần 11 lần số phép chia thử',
  },
  {
    nLabel: '1.000.000',
    basicMaxLoops: '999.998 lần (i = 2 → 999.999)',
    optimizedMaxLoops: '999 lần (i = 2 → 1.000)',
    speedupNote: 'Nhanh hơn khoảng 1000 lần khi n = 1.000.000',
  },
];

// Danh sách các lỗi phổ biến nhất mà sinh viên năm nhất thường gặp khi viết bài số nguyên tố
export const COMMON_BEGINNER_MISTAKES: CommonMistakeItem[] = [
  {
    number: '01',
    title: 'Quên xét điều kiện n < 2',
    wrongSnippet: 'for (int i = 2; i * i <= n; i++) { ... } // Thiếu if (n < 2) return false;',
    whyWrong:
      'Khi người dùng nhập n = 1, 0 hoặc số âm (ví dụ -5), vòng lặp không chạy lần nào và hàm tự động chạy tới dòng return true, kết luận sai rằng 1 hoặc -5 là số nguyên tố.',
    howToFix: 'Luôn kiểm tra ngay đầu hàm: if (n < 2) return false; trước khi vào vòng lặp.',
  },
  {
    number: '02',
    title: 'Dùng điều kiện lặp i <= n thay vì i < n',
    wrongSnippet: 'for (int i = 2; i <= n; i++) { if (n % i == 0) return false; }',
    whyWrong:
      'Mọi số nguyên n >= 2 đều chia hết cho chính nó (n % n == 0). Nếu cho i chạy tới bằng n thì hàm sẽ luôn trả về false với mọi số n >= 2 (kể cả các số nguyên tố như 2, 5, 7).',
    howToFix:
      'Với cách cơ bản chỉ dùng i < n; còn với cách tối ưu dùng 1LL * i * i <= n (hoặc i <= sqrt(n)).',
  },
  {
    number: '03',
    title: 'Quên khai báo thư viện #include cần thiết',
    wrongSnippet: 'int k = sqrt(n); // Báo lỗi biên dịch nếu thiếu #include <cmath>',
    whyWrong:
      'Trong C++, hàm sqrt() nằm trong thư viện <cmath>, còn cin/cout nằm trong <iostream>. Quên #include sẽ khiến trình biên dịch báo lỗi "was not declared in this scope".',
    howToFix:
      'Bổ sung đủ #include <iostream> và #include <cmath> ở đầu tệp, hoặc dùng điều kiện i * i <= n (với n nhỏ) nếu không muốn gọi hàm sqrt().',
  },
  {
    number: '04',
    title: 'Viết điều kiện i < sqrt(n) thay vì i <= sqrt(n)',
    wrongSnippet: 'for (int i = 2; i < sqrt(n); i++) { if (n % i == 0) return false; }',
    whyWrong:
      'Thiếu dấu bằng làm bỏ sót ước đúng bằng căn bậc hai, khiến các số chính phương như 4, 9, 25 bị nhận nhầm là số nguyên tố. Ví dụ với n = 9: sqrt(9) = 3, điều kiện i < 3 chỉ kiểm tra i = 2 (9 không chia hết cho 2) rồi dừng vòng lặp mà bỏ qua i = 3, nên hàm trả về true sai kết quả.',
    howToFix:
      'Đổi điều kiện thành i <= sqrt(n), hoặc viết an toàn hơn bằng số nguyên 1LL * i * i <= n để không bỏ sót ước bằng căn bậc hai và tránh sai số dấu phẩy động.',
  },
];

// Danh sách các mốc thử nhanh cho bộ mô phỏng số vòng lặp trên Trang 1
export const SIMULATOR_PRESETS: number[] = [1, 2, 17, 100, 997, 1000000];

/*
 * Hàm định dạng số nguyên có dấu chấm phân cách hàng nghìn theo thói quen đọc tiếng Việt.
 * Ví dụ: 1000000 -> "1.000.000".
 */
export function formatVietnameseNumber(value: number): string {
  return value.toLocaleString('vi-VN');
}

/*
 * Hàm phân tích tính nguyên tố và tính chính xác số vòng lặp của 2 thuật toán cho số nguyên n.
 * Lưu ý hiệu năng: chỉ chạy vòng lặp thật đến sqrt(n) nên luôn phản hồi tức thì ngay cả với n = 1.000.000.000,
 * đồng thời suy diễn chính xác số vòng lặp của thuật toán cơ bản mà không làm đơ trình duyệt.
 */
export function simulatePrimeAlgorithms(n: number): PrimeSimulationResult {
  // Trường hợp biên: số nhỏ hơn 2 không phải số nguyên tố và dừng ngay trước vòng lặp
  if (n < 2) {
    return {
      n,
      isPrime: false,
      explanation: `Vì ${formatVietnameseNumber(n)} < 2 nên cả hai thuật toán dừng ngay ở điều kiện if (n < 2) mà không cần vào vòng lặp.`,
      smallestDivisor: null,
      basicActualLoops: 0,
      optimizedActualLoops: 0,
      basicWorstCaseLoops: 0,
      optimizedWorstCaseLoops: 0,
      sqrtLimit: 0,
    };
  }

  const sqrtLimit = Math.floor(Math.sqrt(n));
  const basicWorstCaseLoops = Math.max(0, n - 2); // Số giá trị nguyên từ 2 đến n - 1
  const optimizedWorstCaseLoops = Math.max(0, sqrtLimit - 1); // Số giá trị nguyên từ 2 đến floor(sqrt(n))

  // Chạy kiểm tra ước nhỏ nhất từ 2 đến sqrt(n)
  let smallestDivisor: number | null = null;
  let optimizedActualLoops = 0;

  for (let i = 2; i <= sqrtLimit; i += 1) {
    optimizedActualLoops += 1;
    if (n % i === 0) {
      smallestDivisor = i;
      break;
    }
  }

  // Nếu có ước d <= sqrt(n), cả 2 thuật toán đều dừng ngay ở bước i = d (sau d - 1 lần lặp)
  // Nếu không có ước nào, n là số nguyên tố: cách cơ bản phải chạy hết n - 2 lần, cách tối ưu chỉ chạy sqrt(n) - 1 lần
  if (smallestDivisor !== null) {
    const basicActualLoops = smallestDivisor - 1;
    const pairedFactor = n / smallestDivisor;

    return {
      n,
      isPrime: false,
      explanation: `${formatVietnameseNumber(n)} không phải số nguyên tố vì chia hết cho ${formatVietnameseNumber(smallestDivisor)} (${formatVietnameseNumber(n)} = ${formatVietnameseNumber(smallestDivisor)} × ${formatVietnameseNumber(pairedFactor)}).`,
      smallestDivisor,
      basicActualLoops,
      optimizedActualLoops,
      basicWorstCaseLoops,
      optimizedWorstCaseLoops,
      sqrtLimit,
    };
  }

  return {
    n,
    isPrime: true,
    explanation: `${formatVietnameseNumber(n)} là số nguyên tố vì không chia hết cho bất kỳ số nào từ 2 đến ${formatVietnameseNumber(Math.max(2, sqrtLimit))}.`,
    smallestDivisor: null,
    basicActualLoops: basicWorstCaseLoops,
    optimizedActualLoops: optimizedWorstCaseLoops,
    basicWorstCaseLoops,
    optimizedWorstCaseLoops,
    sqrtLimit,
  };
}
