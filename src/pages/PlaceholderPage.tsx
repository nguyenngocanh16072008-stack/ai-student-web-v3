/*
 * File này xây dựng trang khung tạm thời cho 4 trang còn lại của website:
 * Phòng chat AI, Bài học Số nguyên tố, Giải thích code C++, và Bài tập & Kiểm tra.
 * Nhiệm vụ: chỉ hiển thị đúng tiêu đề trang và dòng chữ "Chức năng đang được phát triển".
 */

// Khai báo thuộc tính (props) đầu vào cho trang tạm thời
interface PlaceholderPageProps {
  title: string; // Tiêu đề của trang tương ứng đang được mở
}

/*
 * Component PlaceholderPage hiển thị nội dung tối giản theo đúng yêu cầu giai đoạn hiện tại.
 */
export function PlaceholderPage({ title }: PlaceholderPageProps) {
  return (
    <section className="mx-auto flex min-h-[calc(100vh-11rem)] max-w-4xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6 lg:px-8">
      <div className="w-full rounded-xl border border-slate-200 bg-white px-6 py-16 sm:px-12">
        {/* Tiêu đề chính của trang chức năng */}
        <h1 className="text-balance text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {title}
        </h1>

        {/* Dòng thông báo đúng nguyên văn theo yêu cầu đề bài */}
        <p className="mt-4 text-base text-slate-600">Chức năng đang được phát triển</p>
      </div>
    </section>
  );
}
