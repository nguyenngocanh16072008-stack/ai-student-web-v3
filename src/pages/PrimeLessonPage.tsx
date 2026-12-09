/*
 * File này xây dựng toàn bộ Trang 1: "Bài học C++ về Số nguyên tố" (/so-nguyen-to).
 * Nhiệm vụ: trình bày tuần tự 5 khối kiến thức riêng biệt (Định nghĩa, Thuật toán cơ bản,
 * Thuật toán tối ưu, Bảng so sánh + bộ thử số n trực tiếp, Lỗi thường gặp của người mới)
 * kèm các khung mã C++ nền tối có chú thích tiếng Việt và nút sao chép 2 giây.
 */

import { useState } from 'react'; // Hook theo dõi trạng thái dự phòng khi tải ảnh sơ đồ khối
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Info,
  MessageSquareText,
  XCircle,
} from 'lucide-react'; // Biểu tượng trực quan đi kèm nhãn chữ
import { CodeBlock } from '../components/CodeBlock'; // Khung hiển thị mã C++ nền tối có nút sao chép
import { PrimeLoopSimulator } from '../components/PrimeLoopSimulator'; // Công cụ nhập thử số n so sánh số vòng lặp
import {
  BASIC_PRIME_CPP_CODE,
  COMMON_BEGINNER_MISTAKES,
  COMPARISON_ROWS,
  NON_PRIME_EXAMPLES,
  OPTIMIZED_PRIME_CPP_CODE,
  PRIME_EXAMPLES,
} from '../data/primeLessonData'; // Toàn bộ dữ liệu bài học chuẩn hóa
import type { PagePath } from '../data/routes'; // Kiểu đường dẫn trang để chuyển sang Trang Giải thích code

// Khai báo thuộc tính đầu vào cho PrimeLessonPage
interface PrimeLessonPageProps {
  onNavigate: (path: PagePath) => void; // Hàm chuyển trang mượt sang trang Giải thích mã C++ hoặc Phòng chat AI
  onAskAiAboutCode: (code: string) => void; // Hàm chuyển sang Phòng chat AI và tự gửi đoạn mã kèm câu hỏi giải thích
}

/*
 * Component PrimeLessonPage trình bày bài học C++ về Số nguyên tố cho sinh viên năm nhất.
 * Mỗi phần là một khối nội dung riêng biệt, tách bạch bằng khoảng trắng và viền mảnh dễ đọc.
 */
export function PrimeLessonPage({ onNavigate, onAskAiAboutCode }: PrimeLessonPageProps) {
  // Trạng thái dự phòng nếu hình sơ đồ khối không tải được
  const [hasFlowchartError, setHasFlowchartError] = useState(false);

  /*
   * Hàm xử lý chuyển trang nội bộ khi người học bấm liên kết thực hành ở cuối bài học.
   */
  const handleInternalNavigate = (
    event: React.MouseEvent<HTMLAnchorElement>,
    targetPath: PagePath,
  ) => {
    event.preventDefault();
    onNavigate(targetPath);
  };

  return (
    <div className="bg-slate-50">
      {/* PHẦN MỞ ĐẦU BÀI HỌC */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
          <p className="text-sm font-medium text-blue-700">
            Bài học lập trình C++ cơ bản · Sinh viên năm nhất ngành CNTT
          </p>
          <h1 className="mt-2 text-balance text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
            Bài học: Số nguyên tố trong C++
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-600">
            Hiểu rõ định nghĩa số nguyên tố, so sánh trực quan giữa cách kiểm tra cơ bản và cách
            tối ưu đến căn bậc hai, đồng thời nhận diện sớm các lỗi sinh viên mới học hay mắc phải.
          </p>

          {/* Thanh mục lục dẫn nhanh đến 5 khối nội dung của bài học */}
          <nav
            aria-label="Mục lục bài học số nguyên tố"
            className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-200 pt-4 text-sm text-slate-600"
          >
            <a href="#dinh-nghia" className="hover:text-blue-700 transition-colors">
              01. Định nghĩa
            </a>
            <span aria-hidden="true" className="text-slate-300">
              /
            </span>
            <a href="#thuat-toan-co-ban" className="hover:text-blue-700 transition-colors">
              02. Thuật toán cơ bản
            </a>
            <span aria-hidden="true" className="text-slate-300">
              /
            </span>
            <a href="#thuat-toan-toi-uu" className="hover:text-blue-700 transition-colors">
              03. Thuật toán tối ưu
            </a>
            <span aria-hidden="true" className="text-slate-300">
              /
            </span>
            <a href="#so-sanh-2-cach" className="hover:text-blue-700 transition-colors">
              04. So sánh 2 cách
            </a>
            <span aria-hidden="true" className="text-slate-300">
              /
            </span>
            <a href="#loi-thuong-gap" className="hover:text-blue-700 transition-colors">
              05. Lỗi thường gặp
            </a>
          </nav>
        </div>
      </section>

      {/* NỘI DUNG CHÍNH GỒM 5 KHỐI RIÊNG BIỆT THEO ĐÚNG THỨ TỰ YÊU CẦU */}
      <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        {/* KHỐI 1: ĐỊNH NGHĨA SỐ NGUYÊN TỐ */}
        <section
          id="dinh-nghia"
          aria-labelledby="heading-dinh-nghia"
          className="scroll-mt-24 rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
        >
          <p className="font-mono text-xs font-medium text-blue-700 tabular-nums">01.</p>
          <h2
            id="heading-dinh-nghia"
            className="mt-1.5 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl"
          >
            Định nghĩa số nguyên tố
          </h2>

          <p className="mt-3 text-base leading-relaxed text-slate-700">
            <strong className="font-semibold text-slate-900">Số nguyên tố</strong> là số tự nhiên{' '}
            <strong className="font-semibold text-slate-900">lớn hơn 1</strong>, chỉ có đúng hai
            ước dương phân biệt là <strong className="font-semibold text-slate-900">1</strong> và{' '}
            <strong className="font-semibold text-slate-900">chính nó</strong> (tức là chỉ chia hết
            cho 1 và chính nó).
          </p>

          {/* 2 cột ví dụ rõ ràng: Là số nguyên tố (2, 3, 5, 7, 11) và Không phải số nguyên tố (1, 4, 6, 9) */}
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Nhóm ví dụ LÀ số nguyên tố */}
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-5">
              <div className="flex items-center gap-2 text-emerald-800">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
                <h3 className="text-base font-semibold">Ví dụ số nguyên tố: 2, 3, 5, 7, 11</h3>
              </div>

              <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
                {PRIME_EXAMPLES.map((item) => (
                  <li key={item.value} className="flex items-start gap-3">
                    <span className="font-mono text-sm font-semibold text-emerald-700 tabular-nums w-6 shrink-0">
                      {item.value}
                    </span>
                    <span className="leading-relaxed">{item.reason}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Nhóm ví dụ KHÔNG phải số nguyên tố */}
            <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-5">
              <div className="flex items-center gap-2 text-rose-800">
                <XCircle className="h-5 w-5 shrink-0 text-rose-600" aria-hidden="true" />
                <h3 className="text-base font-semibold">
                  Ví dụ không phải số nguyên tố: 1, 4, 6, 9
                </h3>
              </div>

              <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
                {NON_PRIME_EXAMPLES.map((item) => (
                  <li key={item.value} className="flex items-start gap-3">
                    <span className="font-mono text-sm font-semibold text-rose-700 tabular-nums w-6 shrink-0">
                      {item.value}
                    </span>
                    <span className="leading-relaxed">{item.reason}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* KHỐI 2: THUẬT TOÁN CƠ BẢN (DUYỆT TỪ 2 ĐẾN n - 1) */}
        <section
          id="thuat-toan-co-ban"
          aria-labelledby="heading-co-ban"
          className="scroll-mt-24 rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
        >
          <p className="font-mono text-xs font-medium text-blue-700 tabular-nums">02.</p>
          <h2
            id="heading-co-ban"
            className="mt-1.5 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl"
          >
            Thuật toán cơ bản: duyệt từ 2 đến n - 1
          </h2>

          {/* Giải thích ý tưởng bằng lời đơn giản theo từng bước */}
          <div className="mt-3 space-y-3 text-base leading-relaxed text-slate-700">
            <p>
              Bám sát đúng định nghĩa: nếu <span className="font-mono font-medium">n</span> chỉ chia
              hết cho <span className="font-mono font-medium">1</span> và chính nó, thì trong khoảng
              các số nằm giữa từ <span className="font-mono font-medium">2</span> đến{' '}
              <span className="font-mono font-medium">n - 1</span> sẽ{' '}
              <strong className="font-semibold text-slate-900">không có số nào</strong> chia hết cho{' '}
              <span className="font-mono font-medium">n</span>.
            </p>

            <ol className="list-decimal space-y-1.5 pl-5 text-sm text-slate-600 sm:text-base">
              <li>
                Nếu <span className="font-mono text-slate-900">n &lt; 2</span> → kết luận ngay{' '}
                <strong className="font-medium text-slate-900">không phải</strong> số nguyên tố.
              </li>
              <li>
                Cho biến chạy <span className="font-mono text-slate-900">i</span> đi lần lượt từ{' '}
                <span className="font-mono text-slate-900">2</span> đến{' '}
                <span className="font-mono text-slate-900">n - 1</span>.
              </li>
              <li>
                Tại mỗi bước, kiểm tra phép chia lấy dư{' '}
                <span className="font-mono text-slate-900">n % i == 0</span>. Nếu đúng, dừng sớm và
                trả về <span className="font-mono text-slate-900">false</span>.
              </li>
              <li>
                Nếu chạy hết vòng lặp mà không gặp ước nào → trả về{' '}
                <span className="font-mono text-slate-900">true</span>.
              </li>
            </ol>
          </div>

          {/* Khung mã C++ mẫu nền tối có chú thích từng dòng và nút sao chép */}
          <div className="mt-6">
            <CodeBlock
              title="Thuật toán cơ bản (duyệt i từ 2 đến n - 1)"
              code={BASIC_PRIME_CPP_CODE}
            />

            {/* Nút chuyển nhanh sang Phòng chat AI và tự gửi đoạn mã cơ bản để AI giải thích */}
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={() => onAskAiAboutCode(BASIC_PRIME_CPP_CODE)}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-800 whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-blue-300 hover:bg-blue-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <MessageSquareText className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Hỏi AI về đoạn code này</span>
              </button>
            </div>
          </div>
        </section>

        {/* KHỐI 3: THUẬT TOÁN TỐI ƯU (DUYỆT TỪ 2 ĐẾN CĂN BẬC HAI CỦA n) */}
        <section
          id="thuat-toan-toi-uu"
          aria-labelledby="heading-toi-uu"
          className="scroll-mt-24 rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
        >
          <p className="font-mono text-xs font-medium text-blue-700 tabular-nums">03.</p>
          <h2
            id="heading-toi-uu"
            className="mt-1.5 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl"
          >
            Thuật toán tối ưu: chỉ duyệt từ 2 đến căn bậc hai của n (√n)
          </h2>

          {/* Giải thích trực quan vì sao chỉ cần kiểm tra đến căn bậc hai của n */}
          <div className="mt-3 space-y-3 text-base leading-relaxed text-slate-700">
            <p>
              <strong className="font-semibold text-slate-900">Vì sao chỉ cần kiểm tra đến √n?</strong>{' '}
              Giả sử <span className="font-mono font-medium">n</span> không phải số nguyên tố, khi đó{' '}
              <span className="font-mono font-medium">n</span> luôn viết được thành tích hai ước số
              dương <span className="font-mono font-medium">n = a × b</span> (với{' '}
              <span className="font-mono">1 &lt; a ≤ b &lt; n</span>).
            </p>
            <p>
              Trong cặp ước này, <strong className="font-semibold text-slate-900">không thể</strong>{' '}
              cả <span className="font-mono">a</span> và <span className="font-mono">b</span> cùng
              lớn hơn <span className="font-mono">√n</span> (vì khi đó{' '}
              <span className="font-mono">a × b &gt; √n × √n = n</span>, vô lý). Do đó, chắc chắn
              phải có ít nhất một ước <span className="font-mono font-medium">a ≤ √n</span>.
            </p>
            <div className="rounded-lg border border-blue-200 bg-blue-50/60 px-4 py-3 text-sm text-slate-700">
              <strong className="font-semibold text-blue-900">Ví dụ dễ nhớ với n = 36 (√36 = 6):</strong>{' '}
              Các cặp ước của 36 là <span className="font-mono">(2 × 18)</span>,{' '}
              <span className="font-mono">(3 × 12)</span>,{' '}
              <span className="font-mono">(4 × 9)</span>,{' '}
              <span className="font-mono">(6 × 6)</span>. Mọi ước nhỏ trong từng cặp đều không vượt
              quá <span className="font-mono font-semibold text-blue-800">6</span>. Vậy nếu từ 2 đến
              6 không tìm thấy ước nào, thì từ 7 đến 35 chắc chắn cũng không có!
            </div>
          </div>

          {/* Sơ đồ khối minh họa trực quan thuật toán kiểm tra số nguyên tố */}
          <figure className="mt-6 rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
            {!hasFlowchartError ? (
              <img
                src="/so-do-nguyen-to.png"
                alt="Sơ đồ khối kiểm tra số nguyên tố"
                referrerPolicy="no-referrer"
                onError={() => setHasFlowchartError(true)}
                className="mx-auto h-auto w-full max-w-3xl rounded-lg object-contain"
              />
            ) : (
              <div className="flex min-h-[200px] items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
                Không thể tải hình sơ đồ khối kiểm tra số nguyên tố lúc này.
              </div>
            )}
            <figcaption className="mt-3 text-center text-sm font-medium text-slate-600">
              Sơ đồ khối kiểm tra số nguyên tố
            </figcaption>
          </figure>

          {/* Khung mã C++ mẫu cho thuật toán tối ưu */}
          <div className="mt-6">
            <CodeBlock
              title="Thuật toán tối ưu (chỉ duyệt i với 1LL * i * i <= n)"
              code={OPTIMIZED_PRIME_CPP_CODE}
            />

            {/* Ghi chú ngắn giải thích hằng số 1LL (long long) giúp tránh tràn số khi nhân i * i */}
            <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-blue-200 bg-blue-50/50 px-4 py-3 text-sm text-slate-700">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" />
              <p className="leading-relaxed">
                <strong className="font-semibold text-slate-900">Ghi chú về </strong>
                <code className="rounded bg-blue-100/80 px-1.5 py-0.5 font-mono text-xs font-semibold text-blue-900">
                  1LL
                </code>
                <strong className="font-semibold text-slate-900">: </strong>
                <span className="font-mono font-medium text-slate-900">1LL</span> là hằng số có
                kiểu số nguyên dài (<span className="font-mono text-slate-900">long long</span>).
                Khi viết <span className="font-mono text-slate-900">1LL * i * i &lt;= n</span>,
                phép nhân <span className="font-mono text-slate-900">i * i</span> sẽ được tính trên
                kiểu 64-bit, giúp không bị tràn số (<span className="font-mono text-slate-900">int</span>{' '}
                overflow) khi <span className="font-mono text-slate-900">n</span> lớn.
              </p>
            </div>

            {/* Nút chuyển nhanh sang Phòng chat AI và tự gửi đoạn mã tối ưu để AI giải thích */}
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={() => onAskAiAboutCode(OPTIMIZED_PRIME_CPP_CODE)}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-800 whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-blue-300 hover:bg-blue-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <MessageSquareText className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Hỏi AI về đoạn code này</span>
              </button>
            </div>
          </div>
        </section>

        {/* KHỐI 4: BẢNG SO SÁNH 2 CÁCH + CÔNG CỤ THỬ NGHIỆM SỐ n TRỰC TIẾP */}
        <section
          id="so-sanh-2-cach"
          aria-labelledby="heading-so-sanh"
          className="scroll-mt-24 rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
        >
          <p className="font-mono text-xs font-medium text-blue-700 tabular-nums">04.</p>
          <h2
            id="heading-so-sanh"
            className="mt-1.5 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl"
          >
            So sánh 2 cách: số lần lặp tối đa
          </h2>
          <p className="mt-2 text-base leading-relaxed text-slate-600">
            Khi giá trị <span className="font-mono text-slate-900">n</span> càng lớn, sự chênh lệch
            về tốc độ giữa cách duyệt đến <span className="font-mono text-slate-900">n - 1</span> và
            cách duyệt đến <span className="font-mono text-slate-900">√n</span> càng rõ rệt:
          </p>

          {/* Bảng so sánh rõ ràng với tabular-nums cho cột số liệu */}
          <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[560px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                  <th scope="col" className="px-4 py-3.5 font-semibold">
                    Giá trị n
                  </th>
                  <th scope="col" className="px-4 py-3.5 font-semibold">
                    Thuật toán cơ bản (2 → n - 1)
                  </th>
                  <th scope="col" className="px-4 py-3.5 font-semibold text-blue-800">
                    Thuật toán tối ưu (2 → √n)
                  </th>
                  <th scope="col" className="px-4 py-3.5 font-semibold">
                    Mức độ cải thiện
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.nLabel} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3.5 font-mono font-semibold text-slate-900 tabular-nums">
                      n = {row.nLabel}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-slate-700 tabular-nums">
                      {row.basicMaxLoops}
                    </td>
                    <td className="px-4 py-3.5 font-mono font-semibold text-blue-700 tabular-nums">
                      {row.optimizedMaxLoops}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">{row.speedupNote}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Bộ thử nghiệm số n trực tiếp để sinh viên kiểm chứng thực tế */}
          <PrimeLoopSimulator />
        </section>

        {/* KHỐI 5: LỖI THƯỜNG GẶP CỦA NGƯỜI MỚI */}
        <section
          id="loi-thuong-gap"
          aria-labelledby="heading-loi-thuong-gap"
          className="scroll-mt-24 rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
        >
          <p className="font-mono text-xs font-medium text-blue-700 tabular-nums">05.</p>
          <h2
            id="heading-loi-thuong-gap"
            className="mt-1.5 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl"
          >
            Lỗi thường gặp của người mới học C++
          </h2>
          <p className="mt-2 text-base leading-relaxed text-slate-600">
            Dưới đây là 4 lỗi sinh viên năm nhất dễ vướng nhất khi tự viết hàm kiểm tra số nguyên tố.
            Nắm vững chúng giúp bạn tránh mất điểm oan trong bài thực hành:
          </p>

          <div className="mt-6 space-y-5">
            {COMMON_BEGINNER_MISTAKES.map((mistake) => (
              <article
                key={mistake.number}
                className="rounded-xl border border-slate-200 bg-slate-50/60 p-5"
              >
                <div className="flex items-start gap-3">
                  <AlertTriangle
                    className="mt-0.5 h-5 w-5 shrink-0 text-amber-600"
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-base font-semibold text-slate-900">
                      <span className="mr-2 font-mono text-sm text-blue-700 tabular-nums">
                        {mistake.number}.
                      </span>
                      {mistake.title}
                    </h3>

                    {/* Đoạn mã ví dụ lỗi trên nền tối nhỏ gọn */}
                    <div className="mt-3 overflow-x-auto rounded-lg bg-slate-900 px-3.5 py-2.5 font-mono text-xs leading-5 text-rose-200 sm:text-[13px]">
                      <code>{mistake.wrongSnippet}</code>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-slate-700">
                      <strong className="font-semibold text-slate-900">Vì sao sai: </strong>
                      {mistake.whyWrong}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-emerald-900">
                      <strong className="font-semibold text-emerald-800">Cách sửa đúng: </strong>
                      {mistake.howToFix}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* KHỐI CHUYỂN TIẾP SANG TRANG 2: THỰC HÀNH GIẢI THÍCH & SỬA LỖI MÃ C++ */}
        <section className="flex flex-col items-start justify-between gap-4 rounded-xl border border-blue-200 bg-blue-50/50 p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Muốn tự kiểm tra đoạn mã C++ bạn vừa viết?
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              Dán mã của bạn sang trang Giải thích code C++ để Sinh viên AI giải thích từng dòng và
              chỉ ra chỗ cần chỉnh sửa.
            </p>
          </div>

          <a
            href="/giai-thich-code"
            onClick={(event) => handleInternalNavigate(event, '/giai-thich-code')}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <span>Mở Giải thích code C++</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </section>
      </div>
    </div>
  );
}
