import type { Exercise } from '../types/practice';

/**
 * Danh sách bài tập thực hành C++ (chủ đề Số nguyên tố và Vòng lặp).
 * Lưu tách riêng để giảng viên hoặc nhóm phát triển dễ dàng chỉnh sửa, bổ sung.
 */
export const EXERCISES: Exercise[] = [
  // ======================== MỨC DỄ (4 BÀI) ========================
  {
    id: 'easy-1',
    title: 'Kiểm tra số nguyên tố',
    difficulty: 'easy',
    difficultyLabel: 'Mức Dễ',
    topic: 'Số nguyên tố',
    shortDescription: 'Kiểm tra số nguyên n có phải là số nguyên tố hay không.',
    statement:
      'Cho một số nguyên n. Hãy kiểm tra xem n có phải là số nguyên tố hay không. Biết rằng số nguyên tố là số nguyên lớn hơn 1 và chỉ có đúng hai ước nguyên dương là 1 và chính nó.',
    inputSpec: 'Một dòng duy nhất chứa số nguyên n (-10^6 <= n <= 10^9).',
    outputSpec: 'In ra "CO" nếu n là số nguyên tố, ngược lại in ra "KHONG".',
    samples: [
      {
        input: '17',
        output: 'CO',
        note: '17 chỉ chia hết cho 1 và 17.',
      },
      {
        input: '1',
        output: 'KHONG',
        note: 'Số 1 không phải là số nguyên tố theo định nghĩa.',
      },
    ],
    hints: [
      'Gợi ý 1: Hãy xử lý các trường hợp đặc biệt trước khi vào vòng lặp. Với những giá trị n nhỏ hơn 2 (như số âm, 0, 1), kết quả chắc chắn là gì?',
      'Gợi ý 2: Nếu n >= 2, bạn cần kiểm tra xem n có chia hết cho số nào nằm giữa 2 và n - 1 không. Nếu tìm thấy dù chỉ một ước, bạn có cần kiểm tra tiếp không?',
      'Gợi ý 3: Để chạy nhanh hơn khi n lớn (tới 10^9), bạn chỉ cần cho vòng lặp kiểm tra các ước từ 2 đến phần nguyên căn bậc hai của n (tức là điều kiện bình phương biến đếm nhỏ hơn hoặc bằng n).',
    ],
  },
  {
    id: 'easy-2',
    title: 'Liệt kê số nguyên tố đến N',
    difficulty: 'easy',
    difficultyLabel: 'Mức Dễ',
    topic: 'Số nguyên tố & Vòng lặp',
    shortDescription: 'In ra tất cả các số nguyên tố nằm trong khoảng từ 2 đến N.',
    statement:
      'Cho số nguyên dương N. Hãy viết chương trình liệt kê theo thứ tự tăng dần tất cả các số nguyên tố nhỏ hơn hoặc bằng N.',
    inputSpec: 'Một số nguyên dương N (1 <= N <= 1000).',
    outputSpec:
      'Các số nguyên tố nhỏ hơn hoặc bằng N, cách nhau bởi một khoảng trắng. Nếu không có số nào thì in ra "KHONG CO".',
    samples: [
      {
        input: '10',
        output: '2 3 5 7',
      },
      {
        input: '1',
        output: 'KHONG CO',
      },
    ],
    hints: [
      'Gợi ý 1: Hãy tách bài toán thành 2 việc nhỏ: viết một hàm phụ chỉ để kiểm tra một số x có nguyên tố không, rồi dùng vòng lặp chính duyệt x từ 2 đến N.',
      'Gợi ý 2: Dùng một biến cờ đếm (ví dụ biến đếm số lượng đã in ra) để nhận biết trường hợp N = 1 không có số nguyên tố nào và in ra "KHONG CO".',
      'Gợi ý 3: Với số chẵn lớn hơn 2, chúng chắc chắn không phải số nguyên tố. Bạn có thể tối ưu vòng lặp bằng cách xử lý riêng số 2, sau đó chỉ duyệt các số lẻ.',
    ],
  },
  {
    id: 'easy-3',
    title: 'Tổng chữ số và kiểm tra nguyên tố',
    difficulty: 'easy',
    difficultyLabel: 'Mức Dễ',
    topic: 'Vòng lặp while & Số nguyên tố',
    shortDescription: 'Tách từng chữ số của N để tính tổng rồi kiểm tra tổng đó có nguyên tố không.',
    statement:
      'Cho một số nguyên dương N. Hãy tính tổng các chữ số của N, sau đó cho biết tổng chữ số vừa tính được có phải là số nguyên tố hay không.',
    inputSpec: 'Một số nguyên dương N (1 <= N <= 10^12).',
    outputSpec:
      'Dòng 1 in tổng các chữ số của N. Dòng 2 in "NGUYEN TO" nếu tổng đó là số nguyên tố, ngược lại in "KHONG".',
    samples: [
      {
        input: '23',
        output: '5\nNGUYEN TO',
        note: 'Tổng chữ số là 2 + 3 = 5, và 5 là số nguyên tố.',
      },
      {
        input: '19',
        output: '10\nKHONG',
        note: 'Tổng chữ số là 1 + 9 = 10, không phải số nguyên tố.',
      },
    ],
    hints: [
      'Gợi ý 1: Để lấy chữ số hàng đơn vị cuối cùng của một số nguyên dương, hãy nhớ đến phép chia lấy dư cho 10.',
      'Gợi ý 2: Dùng vòng lặp while lặp chừng nào N vẫn lớn hơn 0: mỗi bước cộng chữ số cuối vào biến tổng, sau đó chia nguyên N cho 10 để bỏ chữ số cuối vừa xử lý.',
      'Gợi ý 3: Lưu ý kiểu dữ liệu cho N vì N có thể lên tới 10^12 (vượt giới hạn của kiểu int 32-bit thông thường, nên chọn kiểu số nguyên 64-bit).',
    ],
  },
  {
    id: 'easy-4',
    title: 'Đếm số nguyên tố trong đoạn [A, B]',
    difficulty: 'easy',
    difficultyLabel: 'Mức Dễ',
    topic: 'Vòng lặp for & Số nguyên tố',
    shortDescription: 'Đếm xem có bao nhiêu số nguyên tố nằm giữa hai mốc A và B cho trước.',
    statement:
      'Cho hai số nguyên dương A và B (A <= B). Hãy đếm xem trong đoạn từ A đến B (tính cả A và B) có tất cả bao nhiêu số nguyên tố.',
    inputSpec: 'Hai số nguyên dương A và B trên cùng một dòng (1 <= A <= B <= 10^4).',
    outputSpec: 'Một số nguyên duy nhất là số lượng số nguyên tố đếm được trong đoạn [A, B].',
    samples: [
      {
        input: '5 15',
        output: '4',
        note: 'Có 4 số nguyên tố là 5, 7, 11, 13.',
      },
      {
        input: '14 16',
        output: '0',
      },
    ],
    hints: [
      'Gợi ý 1: Khởi tạo một biến đếm bằng 0 trước khi bắt đầu vòng lặp duyệt từ A đến B.',
      'Gợi ý 2: Ở mỗi giá trị chạy từ A tới B, gọi lại logic kiểm tra số nguyên tố đã học. Nếu đúng thì tăng biến đếm thêm 1.',
      'Gợi ý 3: Hãy kiểm tra kỹ trường hợp A = 1 để chắc chắn rằng số 1 không bị đếm nhầm là số nguyên tố.',
    ],
  },

  // ======================== MỨC TRUNG BÌNH (4 BÀI) ========================
  {
    id: 'medium-1',
    title: 'Phân tích thừa số nguyên tố',
    difficulty: 'medium',
    difficultyLabel: 'Mức Trung bình',
    topic: 'Vòng lặp lồng nhau & Số nguyên tố',
    shortDescription: 'Biểu diễn một số nguyên dương N thành tích các thừa số nguyên tố tăng dần.',
    statement:
      'Cho số nguyên dương N (N >= 2). Hãy phân tích N thành tích các thừa số nguyên tố theo thứ tự không giảm.',
    inputSpec: 'Một số nguyên dương N (2 <= N <= 10^9).',
    outputSpec:
      'Các thừa số nguyên tố theo thứ tự không giảm, ngăn cách nhau bởi dấu " x " (khoảng trắng, chữ x thường, khoảng trắng).',
    samples: [
      {
        input: '60',
        output: '2 x 2 x 3 x 5',
      },
      {
        input: '13',
        output: '13',
      },
    ],
    hints: [
      'Gợi ý 1: Hãy thử chia N lần lượt cho các ước từ 2 trở đi. Khi N chia hết cho i, bạn hãy dùng một vòng lặp while để chia N cho i liên tục cho đến khi không chia hết nữa.',
      'Gợi ý 2: Tại sao khi chia hết tất cả các lần của ước nhỏ hơn (ví dụ đã chia hết cho 2) thì ta không lo đếm nhầm hợp số (như 4, 6) ở các bước sau? Hãy nghĩ thử theo tính chất chia hết!',
      'Gợi ý 3: Bạn chỉ cần cho biến i chạy đến căn bậc hai của N hiện tại. Nếu sau vòng lặp mà N vẫn lớn hơn 1, phần N còn lại chính là thừa số nguyên tố cuối cùng.',
    ],
  },
  {
    id: 'medium-2',
    title: 'Tìm N số nguyên tố đầu tiên',
    difficulty: 'medium',
    difficultyLabel: 'Mức Trung bình',
    topic: 'Vòng lặp không biết trước số lần lặp',
    shortDescription: 'In ra đúng N số nguyên tố đầu tiên kể từ số 2.',
    statement:
      'Khác với việc liệt kê các số nguyên tố không vượt quá một ngưỡng, bài toán này yêu cầu bạn nhập số lượng N và in ra đúng N số nguyên tố đầu tiên theo thứ tự tăng dần.',
    inputSpec: 'Một số nguyên dương N (1 <= N <= 1000).',
    outputSpec: 'Đúng N số nguyên tố đầu tiên trên một dòng, cách nhau bởi một khoảng trắng.',
    samples: [
      {
        input: '5',
        output: '2 3 5 7 11',
      },
      {
        input: '1',
        output: '2',
      },
    ],
    hints: [
      'Gợi ý 1: Vì chưa biết số nguyên tố thứ N có giá trị lớn tới đâu, vòng lặp while với điều kiện dựa trên biến đếm số lượng đã tìm được sẽ phù hợp hơn vòng lặp for cố định cận trên.',
      'Gợi ý 2: Dùng hai biến: một biến đếm số lượng đã tìm thấy (ban đầu bằng 0) và một biến ứng viên bắt đầu từ 2 tăng dần từng đơn vị.',
      'Gợi ý 3: Mỗi khi ứng viên hiện tại là số nguyên tố, in ra ứng viên đó và tăng biến đếm lên 1. Dừng vòng lặp ngay khi biến đếm bằng N.',
    ],
  },
  {
    id: 'medium-3',
    title: 'Cặp số nguyên tố sinh đôi',
    difficulty: 'medium',
    difficultyLabel: 'Mức Trung bình',
    topic: 'Số nguyên tố & Vòng lặp',
    shortDescription: 'Tìm các cặp số nguyên tố (p, q) nhỏ hơn hoặc bằng N sao cho q - p = 2.',
    statement:
      'Hai số nguyên tố được gọi là "sinh đôi" nếu hiệu của chúng bằng 2 (ví dụ: 3 và 5, hoặc 11 và 13). Cho số nguyên dương N, hãy liệt kê tất cả các cặp số nguyên tố sinh đôi (p, p + 2) thỏa mãn p + 2 <= N.',
    inputSpec: 'Một số nguyên dương N (5 <= N <= 5000).',
    outputSpec:
      'Mỗi dòng in một cặp số theo định dạng "(p, p+2)" theo thứ tự tăng dần của p. Nếu không có cặp nào thì in "KHONG CO".',
    samples: [
      {
        input: '15',
        output: '(3, 5)\n(5, 7)\n(11, 13)',
      },
    ],
    hints: [
      'Gợi ý 1: Lưu ý điều kiện biên: cả p và p + 2 đều phải nằm trong giới hạn <= N, nên vòng lặp duyệt p chỉ cần chạy đến N - 2.',
      'Gợi ý 2: Tại mỗi giá trị p, bạn chỉ cần kiểm tra đồng thời p là số nguyên tố VÀ p + 2 cũng là số nguyên tố.',
      'Gợi ý 3: Với mọi p > 2 là số nguyên tố thì p đều là số lẻ, do đó bạn có thể bắt đầu p từ 3 và tăng bước nhảy thêm 2 mỗi lần lặp để giảm một nửa số phép kiểm tra.',
    ],
  },
  {
    id: 'medium-4',
    title: 'Số siêu nguyên tố',
    difficulty: 'medium',
    difficultyLabel: 'Mức Trung bình',
    topic: 'Vòng lặp lồng ghép & Phân tách số',
    shortDescription: 'Kiểm tra một số có vẫn giữ tính nguyên tố khi bỏ dần chữ số từ phải sang trái.',
    statement:
      'Một số nguyên dương được gọi là "siêu nguyên tố" nếu bản thân nó là số nguyên tố, và khi lần lượt xóa chữ số hàng đơn vị (bên phải cùng) thì các số mới tạo thành vẫn là số nguyên tố cho đến khi chỉ còn 1 chữ số. Ví dụ: 233 là siêu nguyên tố vì 233, 23 và 2 đều là số nguyên tố.',
    inputSpec: 'Một số nguyên dương N (2 <= N <= 10^9).',
    outputSpec: 'In ra "CO" nếu N là số siêu nguyên tố, ngược lại in ra "KHONG".',
    samples: [
      {
        input: '233',
        output: 'CO',
        note: '233, 23, 2 đều là số nguyên tố.',
      },
      {
        input: '17',
        output: 'KHONG',
        note: '17 là số nguyên tố nhưng khi bỏ số 7 còn lại 1 không phải số nguyên tố.',
      },
    ],
    hints: [
      'Gợi ý 1: Hãy kết hợp kỹ thuật kiểm tra số nguyên tố với vòng lặp chia nguyên cho 10 ở bài tổng chữ số.',
      'Gợi ý 2: Sử dụng vòng lặp while (N > 0): ở mỗi bước, nếu N hiện tại KHÔNG phải số nguyên tố thì có thể kết luận ngay là "KHONG" và dừng chương trình/vòng lặp sớm.',
      'Gợi ý 3: Nếu N vượt qua kiểm tra số nguyên tố, chia nguyên N cho 10 để cắt bỏ chữ số cuối rồi tiếp tục vòng lặp. Nếu vòng lặp kết thúc trọn vẹn mà không bị loại ở bước nào thì kết luận là "CO".',
    ],
  },
];
