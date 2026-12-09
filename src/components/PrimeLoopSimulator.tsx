/*
 * File này xây dựng công cụ tương tác nhỏ "Thử kiểm tra số n & So sánh số vòng lặp trực tiếp"
 * đặt ngay trong Khối 4 của Trang 1 (Bài học Số nguyên tố).
 * Nhiệm vụ: giúp sinh viên nhập thử bất kỳ số n nào và thấy ngay sự khác biệt số lần lặp giữa 2 cách.
 */

import { useState } from 'react'; // Hook quản lý giá trị n người học đang nhập
import { CheckCircle2, Info, XCircle } from 'lucide-react'; // Biểu tượng phân biệt kết quả (không dùng mỗi màu sắc)
import {
  formatVietnameseNumber,
  SIMULATOR_PRESETS,
  simulatePrimeAlgorithms,
} from '../data/primeLessonData'; // Hàm tính toán số vòng lặp chính xác và các mốc thử nhanh

// Giới hạn an toàn cho giá trị nhập để tránh tràn số chính xác trong JavaScript
const MAX_ALLOWED_N = 1_000_000_000;
const MIN_ALLOWED_N = -1_000_000_000;

/*
 * Component PrimeLoopSimulator cho phép sinh viên nhập số n hoặc bấm mốc nhanh
 * để đối chiếu số lần lặp thực tế và số lần lặp tối đa của 2 thuật toán.
 */
export function PrimeLoopSimulator() {
  // Giá trị chuỗi trong ô nhập (mặc định 997 là số nguyên tố lớn giúp thấy ngay sự chênh lệch rõ rệt)
  const [inputValue, setInputValue] = useState('997');

  // Phân tích chuỗi người dùng nhập thành số nguyên hợp lệ
  const trimmed = inputValue.trim();
  const parsedNumber = /^-?\d+$/.test(trimmed) ? Number(trimmed) : NaN;
  const isOutOfRange =
    !Number.isNaN(parsedNumber) &&
    (parsedNumber > MAX_ALLOWED_N || parsedNumber < MIN_ALLOWED_N);

  const validationError =
    trimmed.length === 0
      ? 'Hãy nhập một số nguyên n để xem số vòng lặp.'
      : Number.isNaN(parsedNumber)
        ? 'Vui lòng chỉ nhập số nguyên (ví dụ: 17, 100 hoặc 1000000).'
        : isOutOfRange
          ? 'Vui lòng nhập số nguyên trong khoảng từ -1.000.000.000 đến 1.000.000.000.'
          : null;

  // Chỉ tính kết quả khi giá trị hợp lệ
  const result = validationError === null ? simulatePrimeAlgorithms(parsedNumber) : null;

  // Tính phần trăm độ dài thanh trực quan cho số lần lặp tối đa giữa 2 cách
  const optimizedBarWidthPercent =
    result && result.basicWorstCaseLoops > 0
      ? Math.max(2, Math.round((result.optimizedWorstCaseLoops / result.basicWorstCaseLoops) * 100))
      : 0;

  return (
    <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50/40 p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Thử nghiệm trực tiếp: nhập số n để so sánh số vòng lặp
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Thử các số nguyên tố lớn (như 997) và hợp số (như 100) để thấy rõ khi nào thuật toán tối ưu tạo khác biệt lớn nhất.
          </p>
        </div>

        {/* Ô nhập số nguyên n */}
        <div className="w-full sm:w-56 shrink-0">
          <label htmlFor="prime-simulator-input" className="block text-xs font-medium text-slate-700">
            Nhập số nguyên n
          </label>
          <input
            id="prime-simulator-input"
            type="text"
            inputMode="numeric"
            value={inputValue}
            onChange={(event) => setInputValue(event.target.value)}
            placeholder="Ví dụ: 997"
            className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm text-slate-900 tabular-nums transition-colors duration-150 focus:border-blue-600 focus:outline-none"
          />
        </div>
      </div>

      {/* Hàng nút mốc thử nhanh (interactive buttons) */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-500">Thử nhanh:</span>
        {SIMULATOR_PRESETS.map((preset) => {
          const isSelected = result?.n === preset;
          return (
            <button
              key={preset}
              type="button"
              onClick={() => setInputValue(String(preset))}
              className={`min-h-9 rounded-lg border px-3 py-1.5 font-mono text-xs font-medium whitespace-nowrap shrink-0 tabular-nums transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                isSelected
                  ? 'border-blue-700 bg-blue-700 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:text-blue-700'
              }`}
            >
              n = {formatVietnameseNumber(preset)}
            </button>
          );
        })}
      </div>

      {/* Thông báo khi ô nhập trống hoặc không hợp lệ */}
      {validationError && (
        <div
          role="status"
          className="mt-4 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
        >
          <Info className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Khu vực hiển thị kết quả kiểm tra và đối chiếu số vòng lặp */}
      {result && (
        <div className="mt-5 space-y-4">
          {/* Kết luận nguyên tố (kết hợp biểu tượng + nhãn chữ rõ ràng, không dùng mỗi màu sắc) */}
          <div className="flex items-start gap-3 rounded-lg border border-slate-200 bg-white p-4">
            {result.isPrime ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
            ) : (
              <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" aria-hidden="true" />
            )}
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900">
                {result.isPrime
                  ? `Kết quả: ${formatVietnameseNumber(result.n)} LÀ số nguyên tố`
                  : `Kết quả: ${formatVietnameseNumber(result.n)} KHÔNG phải số nguyên tố`}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">{result.explanation}</p>
            </div>
          </div>

          {/* 2 cột so sánh trực tiếp số vòng lặp giữa thuật toán cơ bản và tối ưu */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Cột 1: Thuật toán cơ bản */}
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">Thuật toán cơ bản (2 → n - 1)</p>
              <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                {formatVietnameseNumber(result.basicActualLoops)}{' '}
                <span className="font-sans text-sm font-normal text-slate-500">lần lặp thực tế</span>
              </p>
              <p className="mt-1 text-xs text-slate-500 tabular-nums">
                Tối đa nếu duyệt hết: {formatVietnameseNumber(result.basicWorstCaseLoops)} lần
              </p>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-slate-500 transition-all duration-200"
                  style={{ width: result.basicWorstCaseLoops > 0 ? '100%' : '0%' }}
                />
              </div>
            </div>

            {/* Cột 2: Thuật toán tối ưu */}
            <div className="rounded-lg border border-blue-200 bg-white p-4">
              <p className="text-xs font-medium text-blue-700">
                Thuật toán tối ưu (2 → ⌊√n⌋ = {formatVietnameseNumber(result.sqrtLimit)})
              </p>
              <p className="mt-1.5 font-mono text-2xl font-bold text-blue-700 tabular-nums">
                {formatVietnameseNumber(result.optimizedActualLoops)}{' '}
                <span className="font-sans text-sm font-normal text-slate-500">lần lặp thực tế</span>
              </p>
              <p className="mt-1 text-xs text-slate-500 tabular-nums">
                Tối đa nếu duyệt hết: {formatVietnameseNumber(result.optimizedWorstCaseLoops)} lần
              </p>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-blue-50">
                <div
                  className="h-full rounded-full bg-blue-700 transition-all duration-200"
                  style={{ width: `${optimizedBarWidthPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* Ghi chú sư phạm bổ sung khi n là hợp số chẵn/nhỏ có ước đầu tiên sớm */}
          {!result.isPrime && result.smallestDivisor !== null && (
            <p className="text-xs leading-relaxed text-slate-600">
              Ghi chú: Vì {formatVietnameseNumber(result.n)} chia hết cho{' '}
              <span className="font-mono font-medium text-slate-800">
                {formatVietnameseNumber(result.smallestDivisor)}
              </span>{' '}
              ngay từ sớm nên cả hai cách cùng dừng sau{' '}
              <span className="font-mono font-medium text-slate-800 tabular-nums">
                {formatVietnameseNumber(result.basicActualLoops)}
              </span>{' '}
              lần lặp. Sự vượt trội của cách tối ưu thể hiện rõ nhất ở trường hợp xấu nhất (khi n là số nguyên tố hoặc có ước nhỏ nhất gần √n).
            </p>
          )}
        </div>
      )}
    </div>
  );
}
