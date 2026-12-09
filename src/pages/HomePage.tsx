/*
 * File này xây dựng toàn bộ nội dung Trang chủ của website AI STUDENT.
 * Nhiệm vụ: hiển thị Khối giới thiệu (Hero) kèm minh họa tư duy C++,
 * 3 thẻ vấn đề của sinh viên năm nhất và 4 thẻ chức năng bấm vào chuyển trang tương ứng.
 */

import { useState } from 'react'; // Hook theo dõi trạng thái dự phòng khi tải ảnh logo
import {
  ArrowRight,
  ClipboardCheck,
  Code2,
  Hash,
  MessageSquareText,
} from 'lucide-react'; // Các biểu tượng minh họa cho 4 chức năng và nút điều hướng
import { AlgorithmPreview } from '../components/AlgorithmPreview'; // Khối minh họa tư duy thuật toán C++
import {
  FEATURE_CARDS,
  STUDENT_PROBLEMS,
  type PagePath,
} from '../data/routes'; // Dữ liệu 3 vấn đề và 4 thẻ chức năng

// Khai báo thuộc tính (props) mà HomePage nhận từ component gốc App
interface HomePageProps {
  onNavigate: (path: PagePath) => void; // Hàm chuyển trang khi bấm nút CTA hoặc 1 trong 4 thẻ chức năng
}

/*
 * Hàm chọn biểu tượng phù hợp cho từng thẻ chức năng dựa theo đường dẫn URL.
 * Giúp giao diện trực quan hơn và giữ mã JSX bên dưới gọn gàng, dễ đọc.
 */
function renderFeatureIcon(path: PagePath) {
  const iconClassName = 'h-5 w-5 text-blue-700';

  switch (path) {
    case '/phong-chat-ai':
      return <MessageSquareText className={iconClassName} aria-hidden="true" />;
    case '/so-nguyen-to':
      return <Hash className={iconClassName} aria-hidden="true" />;
    case '/giai-thich-code':
      return <Code2 className={iconClassName} aria-hidden="true" />;
    case '/bai-tap':
      return <ClipboardCheck className={iconClassName} aria-hidden="true" />;
    default:
      return <Code2 className={iconClassName} aria-hidden="true" />;
  }
}

/*
 * Component HomePage hiển thị đầy đủ 3 phần chính của Trang chủ:
 * 1. Khối giới thiệu (Hero) + minh họa tư duy thuật toán C++
 * 2. 3 thẻ vấn đề của sinh viên năm nhất
 * 3. 4 thẻ chức năng liên kết trực tiếp đến 4 trang học tập
 */
export function HomePage({ onNavigate }: HomePageProps) {
  // Lưu trạng thái dự phòng nếu ảnh logo gặp lỗi khi tải
  const [hasLogoError, setHasLogoError] = useState(false);

  /*
   * Hàm xử lý sự kiện bấm vào liên kết nội bộ để chuyển trang mượt mà không tải lại trình duyệt.
   */
  const handleCardNavigation = (
    event: React.MouseEvent<HTMLAnchorElement>,
    targetPath: PagePath,
  ) => {
    event.preventDefault(); // Ngăn trình duyệt tải lại toàn bộ trang
    onNavigate(targetPath); // Điều hướng sang đường dẫn mục tiêu
  };

  return (
    <div>
      {/* PHẦN 1: KHỐI GIỚI THIỆU (HERO) */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-stretch gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-12 lg:gap-12 lg:px-8">
          {/* Cột trái: Logo nhận diện, tiêu đề, khẩu hiệu, mô tả ngắn và nút "Bắt đầu học ngay" */}
          <div className="flex flex-col justify-center lg:col-span-7">
            <div className="flex items-center gap-4">
              {!hasLogoError && (
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 sm:h-20 sm:w-20">
                  <img
                    src="/logo.png"
                    alt="Logo AI STUDENT – Sinh viên AI"
                    referrerPolicy="no-referrer"
                    onError={() => setHasLogoError(true)}
                    className="h-full w-full object-contain"
                  />
                </div>
              )}

              <div>
                <p className="text-sm font-medium text-blue-700">
                  Trợ lý học tập thông minh cho sinh viên năm nhất ngành CNTT
                </p>

                {/* Tiêu đề chính của website theo đúng yêu cầu */}
                <h1 className="mt-1.5 text-balance text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-[44px] lg:leading-[1.15]">
                  AI STUDENT – Sinh viên AI
                </h1>
              </div>
            </div>

            {/* Khẩu hiệu học tập có trách nhiệm */}
            <p className="mt-4 text-lg font-semibold text-blue-800 sm:text-xl">
              Học chủ động, hiểu bản chất – không chép đáp án
            </p>

            {/* Đoạn mô tả ngắn gọn mục tiêu hỗ trợ tự học C++ */}
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
              Nền tảng đồng hành cùng sinh viên năm nhất tự học lập trình C++ một cách có trách
              nhiệm. Thay vì đưa sẵn đoạn code làm hộ, AI STUDENT gợi mở từng bước phân tích thuật
              toán, giải thích rõ cơ chế chạy chương trình và giúp bạn rèn luyện tư duy lập trình
              vững chắc.
            </p>

            {/* Nút hành động chính dẫn thẳng tới trang Phòng chat AI */}
            <div className="mt-8 flex items-center">
              <a
                href="/phong-chat-ai"
                onClick={(event) => handleCardNavigation(event, '/phong-chat-ai')}
                className="inline-flex min-h-12 items-center gap-2.5 rounded-lg bg-blue-700 px-6 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <span>Bắt đầu học ngay</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Cột phải: Khối minh họa tư duy thuật toán C++ tinh gọn */}
          <div className="lg:col-span-5">
            <AlgorithmPreview />
          </div>
        </div>
      </section>

      {/* PHẦN 2: 3 THẺ VẤN ĐỀ CỦA SINH VIÊN NĂM NHẤT */}
      <section aria-labelledby="problems-heading" className="bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          {/* Tiêu đề mục giới thiệu 3 khó khăn thực tế */}
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-blue-700">Thực trạng khi mới bắt đầu</p>
            <h2
              id="problems-heading"
              className="mt-2 text-balance text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
            >
              Ba khó khăn phổ biến của sinh viên năm nhất học C++
            </h2>
          </div>

          {/* Lưới 3 cột trên máy tính, tự động xếp 1 cột gọn gàng trên điện thoại */}
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {STUDENT_PROBLEMS.map((problem) => (
              <article
                key={problem.number}
                className="flex flex-col rounded-xl border border-slate-200 bg-white p-6"
              >
                {/* Số thứ tự biên tập sạch sẽ bằng phông đơn cách */}
                <span className="font-mono text-sm font-medium text-blue-700 tabular-nums">
                  {problem.number}.
                </span>
                <h3 className="mt-3 text-lg font-semibold text-slate-900">{problem.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  {problem.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* PHẦN 3: 4 THẺ CHỨC NĂNG CHÍNH (BẤM VÀO CHUYỂN TỚI TRANG TƯƠNG ỨNG) */}
      <section aria-labelledby="features-heading" className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          {/* Tiêu đề mục 4 chức năng */}
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-blue-700">Lộ trình hỗ trợ toàn diện</p>
            <h2
              id="features-heading"
              className="mt-2 text-balance text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
            >
              Các chức năng tự học C++ của AI STUDENT
            </h2>
          </div>

          {/* Lưới 2x2 cân đối trên máy tính, xếp 1 cột trên điện thoại */}
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {FEATURE_CARDS.map((card) => (
              <a
                key={card.path}
                href={card.path}
                onClick={(event) => handleCardNavigation(event, card.path)}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/60 p-6 transition-colors duration-150 hover:border-blue-300 hover:bg-blue-50/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <div>
                  {/* Biểu tượng chức năng đặt trong khung vuông mềm cùng tông xanh học thuật */}
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-blue-100 bg-blue-50">
                    {renderFeatureIcon(card.path)}
                  </div>

                  {/* Tiêu đề và mô tả ngắn của chức năng */}
                  <h3 className="mt-4 text-lg font-semibold text-slate-900 group-hover:text-blue-700 transition-colors duration-150">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{card.summary}</p>
                </div>

                {/* Dòng dẫn hướng cuối thẻ với mũi tên dịch chuyển nhẹ khi di chuột */}
                <div className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-blue-700">
                  <span>{card.actionLabel}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
