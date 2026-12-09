/*
 * File này xây dựng Tab 2 của trang "Bài tập & Kiểm tra": Kiểm tra kiến thức (5 câu trắc nghiệm A/B/C/D).
 * Nhiệm vụ:
 * 1. Gọi máy chủ (POST /api/generate-quiz) để Gemini tạo 5 câu trắc nghiệm mới về Số nguyên tố & Vòng lặp C++.
 * 2. Khi AI lỗi hoặc quá tải, tự động rút ngẫu nhiên 5 câu từ bộ đề dự phòng 10 câu có sẵn.
 * 3. Khi người học nộp bài: chấm điểm thang 10, đánh dấu rõ Đúng/Sai kèm giải thích từng câu và nút "Làm bài mới".
 */

import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Info,
  Loader2,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { pickRandomFallbackQuiz } from '../data/fallbackQuiz';
import type { QuizOptionKey, QuizQuestion } from '../types/practice';

const OPTION_KEYS: QuizOptionKey[] = ['A', 'B', 'C', 'D'];

/*
 * Hàm tạo lời nhận xét khích lệ phù hợp với mức điểm thang 10 của sinh viên.
 */
function getScoreFeedback(scoreOutOfTen: number): string {
  if (scoreOutOfTen === 10) {
    return 'Xuất sắc! Bạn nắm rất vững kiến thức về số nguyên tố và vòng lặp C++.';
  }
  if (scoreOutOfTen >= 8) {
    return 'Rất tốt! Bạn chỉ nhầm nhẹ 1 câu, hãy xem lại giải thích bên dưới để chắc chắn 100% nhé.';
  }
  if (scoreOutOfTen >= 6) {
    return 'Khá ổn! Bạn đã nắm được phần cốt lõi, hãy đọc kỹ giải thích các câu sai để lấp lỗ hổng tư duy.';
  }
  return 'Đừng nản nhé! Hãy đọc kỹ từng phần giải thích bên dưới rồi bấm "Làm bài mới" để ôn tập lại.';
}

/*
 * Component KnowledgeQuizTab quản lý toàn bộ vòng đời một bài kiểm tra trắc nghiệm 5 câu.
 */
export function KnowledgeQuizTab() {
  // Bộ 5 câu hỏi hiện tại
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  // Nguồn sinh bộ đề hiện tại ('ai' hoặc 'fallback')
  const [quizSource, setQuizSource] = useState<'ai' | 'fallback'>('ai');
  // Trạng thái đang gọi Gemini tạo đề mới
  const [isLoadingQuiz, setIsLoadingQuiz] = useState(true);
  // Lựa chọn của người học cho từng câu hỏi (theo id câu hỏi)
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, QuizOptionKey>>({});
  // Trạng thái đã nộp bài hay chưa
  const [isSubmitted, setIsSubmitted] = useState(false);
  // Thông báo nhắc nhẹ khi người học bấm Nộp bài nhưng vẫn còn câu chưa chọn
  const [submitWarning, setSubmitWarning] = useState<string | null>(null);

  // Chống gọi trùng 2 lần trong chế độ StrictMode của React 19 khi mới mở tab
  const hasInitializedRef = useRef(false);

  /*
   * Hàm tải bộ 5 câu trắc nghiệm mới từ Gemini; nếu gặp lỗi/quá tải thì tự lấy 5 câu ngẫu nhiên dự phòng.
   */
  const loadNewQuiz = async () => {
    setIsLoadingQuiz(true);
    setSelectedAnswers({});
    setIsSubmitted(false);
    setSubmitWarning(null);

    try {
      const response = await fetch('/api/generate-quiz', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const payload = (await response.json().catch(() => ({}))) as {
        questions?: QuizQuestion[];
        source?: 'ai' | 'fallback';
      };

      if (
        response.ok &&
        Array.isArray(payload.questions) &&
        payload.questions.length === 5
      ) {
        setQuestions(payload.questions);
        setQuizSource(payload.source === 'fallback' ? 'fallback' : 'ai');
        return;
      }

      // Dự phòng an toàn khi máy chủ trả lỗi hoặc không đủ 5 câu hợp lệ
      setQuestions(pickRandomFallbackQuiz(5));
      setQuizSource('fallback');
    } catch {
      // Dự phòng an toàn khi mất kết nối hoặc quá tải
      setQuestions(pickRandomFallbackQuiz(5));
      setQuizSource('fallback');
    } finally {
      setIsLoadingQuiz(false);
    }
  };

  // Tự động tạo bài kiểm tra ngay khi người học mở Tab Kiểm tra kiến thức lần đầu
  useEffect(() => {
    if (hasInitializedRef.current) {
      return;
    }
    hasInitializedRef.current = true;
    void loadNewQuiz();
  }, []);

  /*
   * Hàm lưu đáp án A/B/C/D khi người học bấm chọn trên từng câu hỏi.
   */
  const handleSelectOption = (questionId: string, optionKey: QuizOptionKey) => {
    if (isSubmitted) {
      return;
    }

    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionKey,
    }));

    if (submitWarning) {
      setSubmitWarning(null);
    }
  };

  // Đếm số câu đã chọn đáp án
  const answeredCount = questions.filter((q) => Boolean(selectedAnswers[q.id])).length;

  /*
   * Hàm xử lý nộp bài: kiểm tra đủ 5 câu và bật chế độ chấm điểm + hiển thị giải thích.
   */
  const handleSubmitQuiz = () => {
    if (questions.length === 0) {
      return;
    }

    if (answeredCount < questions.length) {
      const remaining = questions.length - answeredCount;
      setSubmitWarning(
        `Bạn còn ${remaining} câu chưa chọn đáp án. Hãy hoàn thành đủ cả 5 câu trước khi nộp bài nhé.`,
      );
      return;
    }

    setSubmitWarning(null);
    setIsSubmitted(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Tính số câu đúng và quy đổi điểm thang 10 (mỗi câu đúng = 2 điểm)
  const correctCount = isSubmitted
    ? questions.filter((q) => selectedAnswers[q.id] === q.correctAnswer).length
    : 0;
  const scoreOutOfTen =
    questions.length > 0 ? Math.round((correctCount / questions.length) * 10 * 10) / 10 : 0;

  // Trạng thái đang tải đề kiểm tra
  if (isLoadingQuiz) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
          <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-lg font-bold text-slate-900">
          Đang tạo đề kiểm tra 5 câu trắc nghiệm...
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
          Sinh viên AI đang soạn 5 câu hỏi về Số nguyên tố và Vòng lặp C++. Nếu hệ thống AI đang
          bận, bộ đề dự phòng sẽ tự động được chuẩn bị cho bạn.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Thanh thông tin bài kiểm tra & nút Làm bài mới */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Trắc nghiệm Số nguyên tố & Vòng lặp C++ (5 câu)
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
            {quizSource === 'ai'
              ? 'Bộ đề 5 câu do Sinh viên AI tạo mới'
              : 'Bộ đề 5 câu ngẫu nhiên từ ngân hàng câu hỏi dự phòng'}
            {' · '}
            {isSubmitted
              ? `Đã nộp bài (${correctCount}/${questions.length} câu đúng)`
              : `Đã chọn ${answeredCount}/${questions.length} câu`}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadNewQuiz()}
          className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          <span>Làm bài mới</span>
        </button>
      </div>

      {/* BẢNG KẾT QUẢ CHẤM ĐIỂM THANG 10 SAU KHI NỘP BÀI */}
      {isSubmitted && (
        <section
          aria-live="polite"
          className={`rounded-xl border p-6 ${
            scoreOutOfTen >= 8
              ? 'border-emerald-200 bg-emerald-50/70'
              : scoreOutOfTen >= 6
                ? 'border-blue-200 bg-blue-50/70'
                : 'border-amber-200 bg-amber-50/70'
          }`}
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-600">Kết quả kiểm tra kiến thức</p>
              <div className="mt-1 flex items-baseline gap-3">
                <span className="font-mono text-3xl font-bold tracking-tight text-slate-900 tabular-nums sm:text-4xl">
                  {scoreOutOfTen}/10
                </span>
                <span className="font-mono text-sm font-semibold text-slate-700 tabular-nums">
                  ({correctCount}/{questions.length} câu đúng)
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                {getScoreFeedback(scoreOutOfTen)}
              </p>
            </div>

            <button
              type="button"
              onClick={() => void loadNewQuiz()}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Làm bài mới</span>
            </button>
          </div>
        </section>
      )}

      {/* DANH SÁCH 5 CÂU HỎI TRẮC NGHIỆM A / B / C / D */}
      <div className="space-y-5">
        {questions.map((question, index) => {
          const chosenKey = selectedAnswers[question.id];
          const isCorrect = isSubmitted && chosenKey === question.correctAnswer;

          return (
            <article
              key={question.id}
              className={`rounded-xl border bg-white p-6 ${
                !isSubmitted
                  ? 'border-slate-200'
                  : isCorrect
                    ? 'border-emerald-300'
                    : 'border-rose-300'
              }`}
            >
              {/* Tiêu đề câu hỏi + nhãn kết quả Đúng / Sai sau khi nộp bài */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums">
                  Câu {String(index + 1).padStart(2, '0')} / {String(questions.length).padStart(2, '0')}
                </span>

                {isSubmitted && (
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                      isCorrect ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        <span>Đúng (+2 điểm)</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4" aria-hidden="true" />
                        <span>Sai · Đáp án đúng: {question.correctAnswer}</span>
                      </>
                    )}
                  </span>
                )}
              </div>

              <h3 className="mt-2.5 text-base font-semibold leading-relaxed text-slate-900">
                {question.question}
              </h3>

              {/* Hiển thị đoạn mã C++ minh họa nền tối nếu câu hỏi có mã nguồn */}
              {question.codeSnippet && (
                <pre className="mt-3.5 overflow-x-auto rounded-lg bg-slate-900 px-4 py-3 font-mono text-xs leading-6 text-slate-100 sm:text-[13px]">
                  <code>{question.codeSnippet}</code>
                </pre>
              )}

              {/* 4 phương án A, B, C, D */}
              <div className="mt-4 grid grid-cols-1 gap-2.5">
                {OPTION_KEYS.map((optionKey) => {
                  const isSelected = chosenKey === optionKey;
                  const isCorrectOption = question.correctAnswer === optionKey;

                  let optionClasses =
                    'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-blue-300 hover:bg-blue-50/50';
                  let keyBadgeClasses = 'border-slate-300 bg-white text-slate-700';

                  if (!isSubmitted && isSelected) {
                    optionClasses = 'border-blue-600 bg-blue-50 text-blue-950';
                    keyBadgeClasses = 'border-blue-600 bg-blue-700 text-white';
                  } else if (isSubmitted && isCorrectOption) {
                    optionClasses = 'border-emerald-500 bg-emerald-50/80 text-emerald-950';
                    keyBadgeClasses = 'border-emerald-600 bg-emerald-600 text-white';
                  } else if (isSubmitted && isSelected && !isCorrectOption) {
                    optionClasses = 'border-rose-400 bg-rose-50/80 text-rose-950';
                    keyBadgeClasses = 'border-rose-600 bg-rose-600 text-white';
                  } else if (isSubmitted) {
                    optionClasses = 'border-slate-200 bg-white text-slate-500';
                    keyBadgeClasses = 'border-slate-200 bg-slate-50 text-slate-400';
                  }

                  return (
                    <button
                      key={optionKey}
                      type="button"
                      disabled={isSubmitted}
                      aria-pressed={isSelected}
                      onClick={() => handleSelectOption(question.id, optionKey)}
                      className={`flex min-h-12 w-full items-start gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-default ${optionClasses}`}
                    >
                      <span
                        className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-bold ${keyBadgeClasses}`}
                      >
                        {optionKey}
                      </span>
                      <span className="flex-1 leading-relaxed">{question.options[optionKey]}</span>
                    </button>
                  );
                })}
              </div>

              {/* Giải thích chi tiết từng câu hiển thị sau khi nộp bài */}
              {isSubmitted && (
                <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
                  <strong className="font-semibold text-slate-900">Giải thích: </strong>
                  {question.explanation}
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* Nhắc nhẹ nếu còn câu chưa chọn khi bấm Nộp bài */}
      {submitWarning && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900"
        >
          <Info className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
          <span>{submitWarning}</span>
        </div>
      )}

      {/* Nút hành động cuối trang kiểm tra */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5">
        <p className="text-sm text-slate-600 tabular-nums">
          {isSubmitted
            ? `Điểm của bạn: ${scoreOutOfTen}/10 (${correctCount}/${questions.length} câu đúng).`
            : `Tiến độ làm bài: ${answeredCount}/${questions.length} câu đã chọn đáp án.`}
        </p>

        {!isSubmitted ? (
          <button
            type="button"
            onClick={handleSubmitQuiz}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-blue-700 px-6 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
            <span>Nộp bài & Chấm điểm</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => void loadNewQuiz()}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-blue-700 px-6 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Làm bài mới</span>
          </button>
        )}
      </div>
    </div>
  );
}
