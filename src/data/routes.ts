/*
 * File này chứa danh sách cấu hình tập trung cho 5 trang của website,
 * cùng dữ liệu cho 3 thẻ vấn đề sinh viên năm nhất và 4 thẻ chức năng trên Trang chủ.
 */

// Kiểu dữ liệu đại diện cho 5 đường dẫn URL hợp lệ trong ứng dụng
export type PagePath =
  | '/'
  | '/phong-chat-ai'
  | '/so-nguyen-to'
  | '/giai-thich-code'
  | '/bai-tap';

// Cấu trúc thông tin của từng mục trên thanh menu
export interface NavItem {
  path: PagePath; // Đường dẫn URL riêng của trang
  label: string; // Nhãn hiển thị trên thanh menu
  pageTitle: string; // Tiêu đề chính của trang và tab trình duyệt
}

// Cấu trúc thông tin của mỗi thẻ vấn đề sinh viên năm nhất trên Trang chủ
export interface StudentProblemItem {
  number: string; // Số thứ tự biên tập (01, 02, 03)
  title: string; // Tiêu đề vấn đề
  description: string; // Mô tả ngắn gọn thực trạng sinh viên gặp phải
}

// Cấu trúc thông tin của mỗi thẻ chức năng trên Trang chủ
export interface FeatureCardItem {
  path: PagePath; // Đường dẫn chuyển tới khi người dùng bấm vào thẻ
  title: string; // Tên chức năng khớp với thanh menu
  summary: string; // Mô tả ngắn chức năng giúp ích gì cho việc tự học C++
  actionLabel: string; // Dòng chữ dẫn hướng ở cuối thẻ
}

// Danh sách ĐÚNG 5 mục trên thanh menu điều hướng cố định
export const NAV_ITEMS: NavItem[] = [
  {
    path: '/',
    label: 'Trang chủ',
    pageTitle: 'AI STUDENT – Sinh viên AI – Trợ lý học tập thông minh',
  },
  {
    path: '/phong-chat-ai',
    label: 'Phòng chat AI',
    pageTitle: 'Phòng chat AI',
  },
  {
    path: '/so-nguyen-to',
    label: 'Bài học Số nguyên tố',
    pageTitle: 'Bài học Số nguyên tố',
  },
  {
    path: '/giai-thich-code',
    label: 'Giải thích code C++',
    pageTitle: 'Giải thích code C++',
  },
  {
    path: '/bai-tap',
    label: 'Bài tập & Kiểm tra',
    pageTitle: 'Bài tập & Kiểm tra',
  },
];

// Danh sách 3 thẻ vấn đề thường gặp của sinh viên năm nhất ngành CNTT khi tự học C++
export const STUDENT_PROBLEMS: StudentProblemItem[] = [
  {
    number: '01',
    title: 'Khó tự đọc hiểu thuật toán',
    description:
      'Nhiều sinh viên mới tiếp xúc với vòng lặp, điều kiện rẽ nhánh và hàm trong C++ thường bị rối khi theo dõi từng bước chạy của thuật toán.',
  },
  {
    number: '02',
    title: 'Dễ lạm dụng AI chép code',
    description:
      'Thói quen nhờ AI viết sẵn toàn bộ bài làm giúp chạy ra kết quả nhanh nhưng khiến người học hổng kiến thức nền và lúng túng khi thi thực hành.',
  },
  {
    number: '03',
    title: 'Thiếu công cụ luyện tập có chấm điểm',
    description:
      'Khi tự ôn tập ở nhà, sinh viên ít có môi trường kiểm tra mức độ hiểu bài tức thì để biết mình sai ở tư duy hay ở cú pháp C++.',
  },
];

// Danh sách 4 thẻ chức năng chính trên Trang chủ (mỗi thẻ bấm vào sẽ mở đúng trang tương ứng)
export const FEATURE_CARDS: FeatureCardItem[] = [
  {
    path: '/phong-chat-ai',
    title: 'Phòng chat AI',
    summary:
      'Trao đổi với trợ lý học tập theo phương pháp gợi mở từng bước, giúp bạn tự suy luận ý tưởng thuật toán thay vì nhận lời giải sẵn.',
    actionLabel: 'Mở Phòng chat AI',
  },
  {
    path: '/so-nguyen-to',
    title: 'Bài học Số nguyên tố',
    summary:
      'Tìm hiểu bài toán kinh điển của môn lập trình cơ bản qua cách phân tích điều kiện kiểm tra ước số và tối ưu vòng lặp căn bậc hai.',
    actionLabel: 'Xem Bài học Số nguyên tố',
  },
  {
    path: '/giai-thich-code',
    title: 'Giải thích code C++',
    summary:
      'Đọc hiểu ý nghĩa từng dòng lệnh, cách biến thay đổi trong bộ nhớ và phát hiện lỗi logic phổ biến khi tự viết chương trình C++.',
    actionLabel: 'Mở Giải thích code C++',
  },
  {
    path: '/bai-tap',
    title: 'Bài tập & Kiểm tra',
    summary:
      'Thực hành các bài tập C++ phân mức rõ ràng, tự đánh giá năng lực và nhận phản hồi để củng cố kiến thức trước các kỳ kiểm tra.',
    actionLabel: 'Vào Bài tập & Kiểm tra',
  },
];

/*
 * Hàm kiểm tra và chuẩn hóa đường dẫn URL từ trình duyệt.
 * Nếu đường dẫn không thuộc 5 trang đã định nghĩa, tự động đưa về Trang chủ ('/').
 */
export function normalizePath(rawPath: string): PagePath {
  // Xóa dấu '/' thừa ở cuối đường dẫn (trừ trường hợp đường dẫn gốc '/')
  const cleanedPath = rawPath.length > 1 && rawPath.endsWith('/') ? rawPath.slice(0, -1) : rawPath;

  // Tìm xem đường dẫn có khớp với 1 trong 5 trang hợp lệ hay không
  const matchedItem = NAV_ITEMS.find((item) => item.path === cleanedPath);
  return matchedItem ? matchedItem.path : '/';
}

/*
 * Hàm lấy thông tin cấu hình (nhãn, tiêu đề) của trang hiện tại dựa theo đường dẫn URL.
 */
export function getNavItemByPath(path: PagePath): NavItem {
  return NAV_ITEMS.find((item) => item.path === path) ?? NAV_ITEMS[0];
}
