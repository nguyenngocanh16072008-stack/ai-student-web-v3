/*
 * File này xây dựng Tab 1 của trang "Bài tập & Kiểm tra": Bài tập thực hành C++.
 * Nhiệm vụ:
 * 1. Lọc danh sách 8 bài tập theo Mức Dễ / Mức Trung bình (hoặc xem Tất cả).
 * 2. Hiển thị danh sách bài bên trái và chi tiết bài (đề bài, vào/ra, ví dụ mẫu) bên phải.
 * 3. Cung cấp nút "Gợi ý từng bước" (mỗi lần bấm hiện thêm 1 gợi ý, tối đa 3), ô viết code C++
 *    và nút "Nhờ AI nhận xét" gọi POST /api/review-exercise (chỉ ra lỗi và gợi ý sửa, không viết hộ).
 */

import { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  Lightbulb,
  Loader2,
  RotateCcw,
  Send,
  Trash2,
} from 'lucide-react';
import { EXERCISES } from '../data/exercises';
import type {
  Exercise,
  ExerciseDifficulty,
  ExerciseReviewResult,
} from '../types/practice';

// Kiểu bộ lọc độ khó trên thanh điều khiển
type DifficultyFilter = 'all' | ExerciseDifficulty;

// Cấu hình 3 nút lọc rõ ràng, kèm số lượng bài thực tế
const FILTER_OPTIONS: Array<{ value: DifficultyFilter; label: string }> = [
  { value: 'all', label: 'Tất cả' },
  { value: 'easy', label: 'Mức Dễ' },
  { value: 'medium', label: 'Mức Trung bình' },
];

/*
 * Component ExercisePracticeTab xây dựng không gian thực hành giải bài tập C++ 2 cột.
 */
export function ExercisePracticeTab() {
  // Bộ lọc độ khó hiện tại
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyFilter>('all');
  // Mã bài tập đang được chọn để xem và làm bài
  const [selectedExerciseId, setSelectedExerciseId] = useState<string>(EXERCISES[0].id);
  // Lưu số gợi ý đã mở theo từng bài tập (0..3) để chuyển bài không bị mất tiến độ
  const [revealedHintsById, setRevealedHintsById] = useState<Record<string, number>>({});
  // Lưu đoạn mã C++ người học đang viết theo từng bài tập
  const [codeByExerciseId, setCodeByExerciseId] = useState<Record<string, string>>({});
  // Lưu kết quả nhận xét gần nhất của AI theo từng bài tập
  const [reviewByExerciseId, setReviewByExerciseId] = useState<
    Record<string, ExerciseReviewResult | null>
  >({});
  // Lưu trạng thái đang chờ AI nhận xét và thông báo lỗi/nhắc nhở
  const [isReviewing, setIsReviewing] = useState(false);
  const [emptyCodeHint, setEmptyCodeHint] = useState<string | null>(null);
  const [reviewError, setReviewError] = useState<string | null>(null);

  // Lọc danh sách bài tập theo mức độ đã chọn
  const filteredExercises =
    difficultyFilter === 'all'
      ? EXERCISES
      : EXERCISES.filter((exercise) => exercise.difficulty === difficultyFilter);

  // Luôn đảm bảo bài đang chọn nằm trong danh sách hiện tại
  const selectedExercise: Exercise =
    filteredExercises.find((exercise) => exercise.id === selectedExerciseId) ??
    filteredExercises[0] ??
    EXERCISES[0];

  const revealedHintCount = revealedHintsById[selectedExercise.id] ?? 0;
  const maxHints = Math.min(selectedExercise.hints.length, 3);
  const currentCode = codeByExerciseId[selectedExercise.id] ?? '';
  const currentReview = reviewByExerciseId[selectedExercise.id] ?? null;

  // Đếm số dòng mã C++ hiện tại để người học đối chiếu dễ dàng với nhận xét của AI
  const lineCount =
    currentCode.length === 0 ? 0 : currentCode.replace(/\r\n/g, '\n').split('\n').length;

  /*
   * Hàm đổi bộ lọc độ khó: nếu bài đang mở không thuộc mức mới thì tự chọn bài đầu tiên.
   */
  const handleFilterChange = (nextFilter: DifficultyFilter) => {
    setDifficultyFilter(nextFilter);
    setEmptyCodeHint(null);
    setReviewError(null);

    const nextList =
      nextFilter === 'all'
        ? EXERCISES
        : EXERCISES.filter((exercise) => exercise.difficulty === nextFilter);

    if (nextList.length > 0 && !nextList.some((item) => item.id === selectedExerciseId)) {
      setSelectedExerciseId(nextList[0].id);
    }
  };

  /*
   * Hàm chọn một bài tập khác trong danh sách bên trái.
   */
  const handleSelectExercise = (exerciseId: string) => {
    if (isReviewing) {
      return;
    }
    setSelectedExerciseId(exerciseId);
    setEmptyCodeHint(null);
    setReviewError(null);
  };

  /*
   * Hàm mở thêm 1 gợi ý cho bài hiện tại (tối đa 3 gợi ý).
   */
  const handleRevealNextHint = () => {
    setRevealedHintsById((prev) => {
      const currentCount = prev[selectedExercise.id] ?? 0;
      if (currentCount >= maxHints) {
        return prev;
      }
      return {
        ...prev,
        [selectedExercise.id]: currentCount + 1,
      };
    });
  };

  /*
   * Hàm ẩn lại các gợi ý đã mở của bài hiện tại nếu người học muốn tự ôn lại.
   */
  const handleResetHints = () => {
    setRevealedHintsById((prev) => ({
      ...prev,
      [selectedExercise.id]: 0,
    }));
  };

  /*
   * Hàm cập nhật mã nguồn C++ trong ô soạn thảo của bài đang chọn.
   */
  const handleCodeChange = (nextValue: string) => {
    setCodeByExerciseId((prev) => ({
      ...prev,
      [selectedExercise.id]: nextValue,
    }));
    if (emptyCodeHint && nextValue.trim().length > 0) {
      setEmptyCodeHint(null);
    }
  };

  /*
   * Hàm xóa sạch ô mã và nhận xét cũ của bài hiện tại.
   */
  const handleClearCode = () => {
    if (isReviewing) {
      return;
    }
    setCodeByExerciseId((prev) => ({
      ...prev,
      [selectedExercise.id]: '',
    }));
    setReviewByExerciseId((prev) => ({
      ...prev,
      [selectedExercise.id]: null,
    }));
    setEmptyCodeHint(null);
    setReviewError(null);
  };

  /*
   * Hàm gửi bài làm C++ kèm đề bài lên máy chủ (/api/review-exercise) để Sinh viên AI nhận xét.
   */
  const handleRequestAiReview = async () => {
    const trimmedCode = currentCode.trim();

    if (trimmedCode.length === 0) {
      setEmptyCodeHint('Hãy viết hoặc dán đoạn mã C++ bài làm của bạn trước khi nhờ AI nhận xét.');
      setReviewError(null);
      return;
    }

    setEmptyCodeHint(null);
    setReviewError(null);
    setIsReviewing(true);

    const targetExerciseId = selectedExercise.id;

    try {
      const response = await fetch('/api/review-exercise', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: currentCode,
          exercise: {
            title: selectedExercise.title,
            statement: selectedExercise.statement,
            inputSpec: selectedExercise.inputSpec,
            outputSpec: selectedExercise.outputSpec,
            samples: selectedExercise.samples,
          },
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        review?: ExerciseReviewResult;
        error?: string;
      };

      if (!response.ok || !payload.review) {
        throw new Error(
          payload.error ||
            'Không thể nhận phản hồi từ Sinh viên AI lúc này. Bạn vui lòng bấm "Thử lại" nhé.',
        );
      }

      setReviewByExerciseId((prev) => ({
        ...prev,
        [targetExerciseId]: payload.review ?? null,
      }));
    } catch (error: unknown) {
      const friendlyMessage =
        error instanceof Error && error.message
          ? error.message
          : 'Kết nối tới máy chủ bị gián đoạn. Bạn vui lòng bấm "Thử lại" sau giây lát.';
      setReviewError(friendlyMessage);
    } finally {
      setIsReviewing(false);
    }
  };

  // Tính số bài từng nhóm để hiển thị trên nút lọc
  const getCountForFilter = (filter: DifficultyFilter): number => {
    if (filter === 'all') return EXERCISES.length;
    return EXERCISES.filter((item) => item.difficulty === filter).length;
  };

  return (
    <div className="space-y-6">
      {/* Thanh bộ lọc Mức Dễ / Mức Trung bình */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Lọc bài tập theo mức độ"
          className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-white p-1"
        >
          {FILTER_OPTIONS.map((option) => {
            const isActive = difficultyFilter === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => handleFilterChange(option.value)}
                aria-pressed={isActive}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-md px-3.5 py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                  isActive
                    ? 'bg-blue-700 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span>{option.label}</span>
                <span
                  className={`font-mono text-xs tabular-nums ${
                    isActive ? 'text-blue-100' : 'text-slate-400'
                  }`}
                >
                  ({getCountForFilter(option.value)})
                </span>
              </button>
            );
          })}
        </div>

        <p className="text-sm text-slate-500 tabular-nums">
          Đang hiển thị {filteredExercises.length} bài tập thực hành
        </p>
      </div>

      {/* Bố cục 2 cột: Trái (Danh sách bài tập) - Phải (Chi tiết, gợi ý, ô code và nhận xét AI) */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* CỘT TRÁI: DANH SÁCH BÀI TẬP */}
        <aside
          aria-label="Danh sách bài tập thực hành C++"
          className="space-y-2.5 lg:sticky lg:top-24 lg:col-span-4"
        >
          {filteredExercises.map((exercise, index) => {
            const isSelected = exercise.id === selectedExercise.id;
            const hasDraftCode = (codeByExerciseId[exercise.id] ?? '').trim().length > 0;

            return (
              <button
                key={exercise.id}
                type="button"
                disabled={isReviewing}
                onClick={() => handleSelectExercise(exercise.id)}
                aria-current={isSelected ? 'true' : undefined}
                className={`w-full rounded-xl border p-4 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-60 ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50/70'
                    : 'border-slate-200 bg-white hover:border-blue-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span
                    className={`font-medium ${
                      exercise.difficulty === 'easy' ? 'text-emerald-700' : 'text-amber-700'
                    }`}
                  >
                    {exercise.difficultyLabel}
                  </span>
                  <span className="truncate text-slate-500">{exercise.topic}</span>
                </div>

                <h2
                  className={`mt-1.5 text-sm font-semibold leading-snug ${
                    isSelected ? 'text-blue-900' : 'text-slate-900'
                  }`}
                >
                  <span className="mr-1.5 font-mono text-xs text-blue-700 tabular-nums">
                    {String(index + 1).padStart(2, '0')}.
                  </span>
                  {exercise.title}
                </h2>

                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                  {exercise.shortDescription}
                </p>

                {hasDraftCode && (
                  <p className="mt-2 text-[11px] font-medium text-blue-700">
                    Đang có bài làm nháp
                  </p>
                )}
              </button>
            );
          })}
        </aside>

        {/* CỘT PHẢI: CHI TIẾT BÀI TẬP, GỢI Ý TỪNG BƯỚC, Ô CODE C++ VÀ NHẬN XÉT AI */}
        <div className="space-y-6 lg:col-span-8">
          {/* KHỐI 1: ĐỀ BÀI, DỮ LIỆU VÀO/RA VÀ VÍ DỤ MẪU */}
          <article className="rounded-xl border border-slate-200 bg-white p-6 sm:p-7">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-500">
              <span
                className={
                  selectedExercise.difficulty === 'easy' ? 'text-emerald-700' : 'text-amber-700'
                }
              >
                {selectedExercise.difficultyLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span>{selectedExercise.topic}</span>
            </div>

            <h2 className="mt-2 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              {selectedExercise.title}
            </h2>

            {/* Đề bài */}
            <div className="mt-5 border-t border-slate-200 pt-5">
              <h3 className="text-sm font-semibold text-slate-900">Đề bài</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-700 sm:text-base">
                {selectedExercise.statement}
              </p>
            </div>

            {/* Dữ liệu vào & Dữ liệu ra */}
            <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-200 pt-5 sm:grid-cols-2">
              <div className="rounded-lg bg-slate-50 p-4">
                <h3 className="text-xs font-semibold text-slate-900">Dữ liệu vào (Input)</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                  {selectedExercise.inputSpec}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-4">
                <h3 className="text-xs font-semibold text-slate-900">Dữ liệu ra (Output)</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                  {selectedExercise.outputSpec}
                </p>
              </div>
            </div>

            {/* Ví dụ mẫu */}
            <div className="mt-5 border-t border-slate-200 pt-5">
              <h3 className="text-sm font-semibold text-slate-900">Ví dụ mẫu</h3>
              <div className="mt-3 space-y-3">
                {selectedExercise.samples.map((sample, index) => (
                  <div
                    key={`${selectedExercise.id}-sample-${index}`}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                  >
                    <p className="text-xs font-semibold text-slate-500 tabular-nums">
                      Ví dụ {index + 1}
                    </p>
                    <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <p className="text-xs font-medium text-slate-600">Đầu vào</p>
                        <pre className="mt-1 overflow-x-auto rounded-lg bg-slate-900 px-3.5 py-2.5 font-mono text-xs leading-5 text-slate-100">
                          {sample.input}
                        </pre>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-slate-600">Đầu ra</p>
                        <pre className="mt-1 overflow-x-auto rounded-lg bg-slate-900 px-3.5 py-2.5 font-mono text-xs leading-5 text-emerald-300">
                          {sample.output}
                        </pre>
                      </div>
                    </div>
                    {sample.note && (
                      <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                        <strong className="font-semibold text-slate-700">Giải thích: </strong>
                        {sample.note}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Khu vực Gợi ý từng bước (tối đa 3 gợi ý) */}
            <div className="mt-6 border-t border-slate-200 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Lightbulb className="h-4 w-4 text-amber-600" aria-hidden="true" />
                  <h3 className="text-sm font-semibold text-slate-900">Gợi ý tư duy</h3>
                  <span className="font-mono text-xs text-slate-500 tabular-nums">
                    ({revealedHintCount}/{maxHints})
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {revealedHintCount > 0 && (
                    <button
                      type="button"
                      onClick={handleResetHints}
                      className="inline-flex min-h-10 items-center rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 whitespace-nowrap shrink-0 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                    >
                      Ẩn gợi ý
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={revealedHintCount >= maxHints}
                    onClick={handleRevealNextHint}
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-900 whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400"
                  >
                    <Lightbulb className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {revealedHintCount >= maxHints
                        ? 'Đã xem hết 3 gợi ý'
                        : 'Gợi ý từng bước'}
                    </span>
                  </button>
                </div>
              </div>

              {revealedHintCount === 0 ? (
                <p className="mt-2.5 text-xs leading-relaxed text-slate-500">
                  Hãy thử tự suy nghĩ thuật toán trước. Nếu bí ý tưởng, bấm{' '}
                  <strong className="font-medium text-slate-700">Gợi ý từng bước</strong> để mở lần
                  lượt tối đa 3 gợi ý mà không làm lộ đáp án.
                </p>
              ) : (
                <ol className="mt-3.5 space-y-2.5">
                  {selectedExercise.hints.slice(0, revealedHintCount).map((hintText, index) => (
                    <li
                      key={`${selectedExercise.id}-hint-${index}`}
                      className="rounded-lg border border-amber-200 bg-amber-50/60 px-4 py-3 text-sm leading-relaxed text-slate-800"
                    >
                      {hintText}
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </article>

          {/* KHỐI 2: Ô VIẾT CODE C++ & NÚT NHỜ AI NHẬN XÉT */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="practice-cpp-editor"
                className="text-base font-bold text-slate-900"
              >
                Bài làm C++ của bạn
              </label>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {lineCount} dòng
              </span>
            </div>

            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Viết hoặc dán chương trình C++ của bạn vào khung dưới đây. Sinh viên AI sẽ chỉ ra lỗi
              cú pháp, lỗi logic hoặc trường hợp biên và gợi ý hướng tự sửa (không viết lại code
              giải sẵn).
            </p>

            <textarea
              id="practice-cpp-editor"
              rows={13}
              spellCheck={false}
              disabled={isReviewing}
              value={currentCode}
              onChange={(event) => handleCodeChange(event.target.value)}
              placeholder={`#include <iostream>\nusing namespace std;\n\nint main() {\n    // Viết bài làm C++ của bạn cho bài "${selectedExercise.title}" tại đây...\n    return 0;\n}`}
              className="mt-3.5 min-h-[250px] w-full resize-y rounded-xl border border-slate-300 bg-slate-900 p-4 font-mono text-[13px] leading-6 text-slate-100 placeholder:text-slate-500 transition-colors duration-150 focus:border-blue-600 focus:outline-none disabled:opacity-70"
            />

            {emptyCodeHint && (
              <div
                role="alert"
                className="mt-3 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm font-medium text-amber-800"
              >
                <Info className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
                <span>{emptyCodeHint}</span>
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={isReviewing}
                onClick={() => void handleRequestAiReview()}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:bg-blue-400"
              >
                {isReviewing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Sinh viên AI đang nhận xét...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>Nhờ AI nhận xét</span>
                  </>
                )}
              </button>

              {currentCode.length > 0 && (
                <button
                  type="button"
                  disabled={isReviewing}
                  onClick={handleClearCode}
                  className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>Xóa mã</span>
                </button>
              )}
            </div>

            {/* Trạng thái lỗi kết nối AI kèm nút Thử lại */}
            {!isReviewing && reviewError && (
              <div
                role="alert"
                className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-5 text-rose-900"
              >
                <div className="flex items-start gap-3">
                  <AlertCircle
                    className="mt-0.5 h-5 w-5 shrink-0 text-rose-600"
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-rose-900">
                      Không thể hoàn tất nhận xét bài làm
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-rose-800">{reviewError}</p>
                    <button
                      type="button"
                      onClick={() => void handleRequestAiReview()}
                      className="mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3.5 py-2 text-xs font-semibold text-rose-700 whitespace-nowrap shrink-0 transition-colors hover:bg-rose-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Thử lại</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* KẾT QUẢ NHẬN XÉT CỦA SINH VIÊN AI */}
            {!isReviewing && !reviewError && currentReview && (
              <div
                aria-live="polite"
                className="mt-6 space-y-5 border-t border-slate-200 pt-6"
              >
                {/* Khung đánh giá tổng quan */}
                <div
                  className={`rounded-xl border p-4 ${
                    currentReview.verdict === 'correct'
                      ? 'border-emerald-200 bg-emerald-50/70'
                      : currentReview.verdict === 'not_cpp'
                        ? 'border-amber-200 bg-amber-50/70'
                        : 'border-blue-200 bg-blue-50/60'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {currentReview.verdict === 'correct' ? (
                      <CheckCircle2
                        className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
                        aria-hidden="true"
                      />
                    ) : currentReview.verdict === 'not_cpp' ? (
                      <Info
                        className="mt-0.5 h-5 w-5 shrink-0 text-amber-600"
                        aria-hidden="true"
                      />
                    ) : (
                      <AlertTriangle
                        className="mt-0.5 h-5 w-5 shrink-0 text-blue-700"
                        aria-hidden="true"
                      />
                    )}

                    <div>
                      <p
                        className={`text-sm font-semibold ${
                          currentReview.verdict === 'correct'
                            ? 'text-emerald-900'
                            : currentReview.verdict === 'not_cpp'
                              ? 'text-amber-900'
                              : 'text-blue-900'
                        }`}
                      >
                        {currentReview.verdict === 'correct'
                          ? 'Nhận xét của Sinh viên AI · Bài làm đạt yêu cầu'
                          : currentReview.verdict === 'not_cpp'
                            ? 'Nhận xét của Sinh viên AI · Chưa phải mã C++'
                            : 'Nhận xét của Sinh viên AI · Cần chỉnh sửa một vài điểm'}
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                        {currentReview.summary}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Điểm làm tốt */}
                {currentReview.strengths.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">Điểm bạn làm tốt</h3>
                    <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                      {currentReview.strengths.map((item, idx) => (
                        <li key={`strength-${idx}`} className="flex items-start gap-2">
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                            aria-hidden="true"
                          />
                          <span className="leading-relaxed">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Các lỗi hoặc trường hợp biên cần chú ý */}
                {currentReview.issues.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      Lỗi và trường hợp biên cần lưu ý
                    </h3>
                    <div className="mt-2.5 space-y-3">
                      {currentReview.issues.map((issue, idx) => (
                        <div
                          key={`issue-${idx}`}
                          className="rounded-xl border border-rose-200 bg-rose-50/50 p-4"
                        >
                          <p className="text-sm font-semibold text-slate-900">
                            <span className="mr-2 font-mono text-xs font-semibold text-rose-700 tabular-nums">
                              {issue.lineRef}
                            </span>
                            {issue.title}
                          </p>
                          <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                            <strong className="font-semibold text-slate-900">Chi tiết: </strong>
                            {issue.detail}
                          </p>
                          <p className="mt-1.5 text-sm leading-relaxed text-blue-900">
                            <strong className="font-semibold text-blue-800">Gợi ý tự sửa: </strong>
                            {issue.fixHint}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Gợi ý bước tiếp theo */}
                {currentReview.nextSteps.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      Gợi ý bước tiếp theo
                    </h3>
                    <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700">
                      {currentReview.nextSteps.map((step, idx) => (
                        <li key={`next-step-${idx}`}>{step}</li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
