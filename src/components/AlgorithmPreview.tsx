/*
 * File này xây dựng khối minh họa tư duy thuật toán C++ tinh gọn đặt ở bên phải phần Hero Trang chủ.
 * Nhiệm vụ: minh họa trực quan phương pháp học chủ động (phân tích từng bước thay vì chép đáp án)
 * thông qua ví dụ quen thuộc của sinh viên năm nhất: kiểm tra số nguyên tố trong C++.
 */

/*
 * Kiểu dữ liệu cho từng bước tư duy thuật toán hiển thị trong khối minh họa.
 */
interface ThinkingStep {
  step: string; // Số thứ tự bước
  label: string; // Mô tả ngắn gọn bước suy luận
}

// 3 bước tư duy tiêu biểu mà AI STUDENT hướng dẫn sinh viên tự thực hiện
const GUIDED_STEPS: ThinkingStep[] = [
  {
    step: '01',
    label: 'Xác định điều kiện biên: số nhỏ hơn 2 không phải số nguyên tố.',
  },
  {
    step: '02',
    label: 'Gợi mở tối ưu: chỉ cần thử ước i sao cho i * i <= n.',
  },
  {
    step: '03',
    label: 'Tự viết thân vòng lặp và kiểm chứng với n = 1, 2, 9, 17.',
  },
];

/*
 * Component AlgorithmPreview hiển thị khung minh họa tư duy thuật toán C++ sạch sẽ,
 * rõ ràng, không dùng hiệu ứng trang trí rườm rà.
 */
export function AlgorithmPreview() {
  return (
    <div
      aria-label="Minh họa tư duy thuật toán C++"
      className="flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      {/* Phần tiêu đề nhỏ giới thiệu ngữ cảnh ví dụ */}
      <div className="border-b border-slate-200 pb-4">
        <p className="text-xs font-medium text-blue-700">
          Minh họa phương pháp học C++ chủ động
        </p>
        <h2 className="mt-1 text-base font-semibold text-slate-900">
          Bài toán: Kiểm tra số nguyên tố
        </h2>
      </div>

      {/* Đoạn mã C++ minh họa phần khung gợi ý (để sinh viên tự hoàn thiện phần cốt lõi) */}
      <div className="my-5 overflow-x-auto rounded-lg border border-slate-200 bg-slate-900 p-4 font-mono text-[13px] leading-6 text-slate-100">
        <pre className="m-0">
          <code>
            <span className="text-sky-300">bool</span>{' '}
            <span className="text-blue-200">laSoNguyenTo</span>
            {'('}
            <span className="text-sky-300">int</span> n{') {'}
            {'\n'}
            {'  '}
            <span className="text-sky-300">if</span> (n {'<'} 2){' '}
            <span className="text-sky-300">return false</span>;{'\n'}
            {'  '}
            <span className="text-sky-300">for</span> (
            <span className="text-sky-300">int</span> i = 2; i * i {'<='} n; ++i) {'{'}
            {'\n'}
            {'    '}
            <span className="text-slate-400">{'// Tự kiểm tra điều kiện chia hết tại đây'}</span>
            {'\n'}
            {'  }'}
            {'\n'}
            {'  '}
            <span className="text-sky-300">return true</span>;{'\n'}
            {'}'}
          </code>
        </pre>
      </div>

      {/* Danh sách 3 bước suy luận ngắn gọn giúp sinh viên hiểu bản chất bài toán */}
      <ol className="space-y-2.5 text-sm text-slate-600">
        {GUIDED_STEPS.map((item) => (
          <li key={item.step} className="flex items-start gap-3">
            <span className="font-mono text-xs font-medium text-blue-700 tabular-nums pt-0.5 shrink-0">
              {item.step}.
            </span>
            <span className="leading-relaxed">{item.label}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
