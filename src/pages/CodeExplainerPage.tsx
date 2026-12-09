/*
 * File này xây dựng toàn bộ Trang 2: "Giải thích và sửa lỗi mã C++" (/giai-thich-code).
 * Nhiệm vụ:
 * 1. Cho phép sinh viên dán mã C++ nhiều dòng hoặc bấm "Dùng mã mẫu" để nạp ví dụ có lỗi phổ biến.
 * 2. Gửi mã lên máy chủ (/api/analyze-code) để gọi Gemini an toàn và hiển thị kết quả đúng 3 phần:
 *    (1) Đoạn code này làm gì?, (2) Giải thích từng dòng, (3) Lỗi và cách sửa ("Không phát hiện lỗi" nếu đúng).
 * 3. Xử lý đầy đủ trạng thái ô trống, đang phân tích, nội dung không phải mã C++ và lỗi kèm nút "Thử lại".
 */

import { useState } from 'react'; // Hook quản lý mã người dùng dán, trạng thái tải, lỗi và kết quả phân tích
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Code2,
  FileCode2,
  Info,
  Loader2,
  Play,
  RotateCcw,
  Trash2,
} from 'lucide-react'; // Biểu tượng trực quan hỗ trợ phân biệt trạng thái cùng nhãn chữ
import { CodeBlock } from '../components/CodeBlock'; // Khung hiển thị mã gợi ý nền tối khi đầu vào không phải C++
import type { CodeAnalysisResult } from '../types/codeAnalysis'; // Kiểu dữ liệu kết quả phân tích chuẩn hóa

// Đoạn mã mẫu kiểm tra số nguyên tố có cố ý chứa 3 lỗi kinh điển của sinh viên năm nhất:
// (1) Quên #include <cmath> dù gọi sqrt(n), (2) Quên kiểm tra điều kiện n < 2, (3) Dùng vòng lặp i <= n
const SAMPLE_BUGGY_PRIME_CODE = `#include <iostream>
using namespace std;

bool laSoNguyenTo(int n) {
    for (int i = 2; i <= n; i++) {
        if (n % i == 0) {
            return false;
        }
    }
    return true;
}

int main() {
    int n;
    cout << "Nhap n: ";
    cin >> n;
    int can = sqrt(n);
    if (laSoNguyenTo(n)) {
        cout << n << " la so nguyen to (can bac hai gan bang " << can << ")";
    } else {
        cout << n << " khong phai so nguyen to";
    }
    return 0;
}`;

/*
 * Component CodeExplainerPage hiển thị công cụ Giải thích và sửa lỗi mã C++ theo bố cục 2 vùng
 * cân đối trên máy tính và tự động xếp dọc gọn gàng trên màn hình điện thoại.
 */
export function CodeExplainerPage() {
  // Nội dung mã C++ người học nhập hoặc dán vào ô soạn thảo
  const [codeInput, setCodeInput] = useState('');
  // Dòng nhắc nhở khi người dùng bấm phân tích mà chưa nhập mã
  const [emptyHint, setEmptyHint] = useState<string | null>(null);
  // Trạng thái đang chờ máy chủ và mô hình Gemini phân tích
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  // Thông báo lỗi tiếng Việt dễ hiểu nếu gọi API thất bại
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  // Kết quả phân tích có cấu trúc 3 phần trả về từ máy chủ
  const [analysisResult, setAnalysisResult] = useState<CodeAnalysisResult | null>(null);

  // Đếm số dòng hiện có trong ô nhập để sinh viên dễ đối chiếu với số dòng AI nhắc tới
  const lineCount = codeInput.length === 0 ? 0 : codeInput.replace(/\r\n/g, '\n').split('\n').length;

  /*
   * Hàm gọi API phía máy chủ (/api/analyze-code) để phân tích đoạn mã C++.
   * Trình duyệt chỉ gửi nội dung mã lên máy chủ nội bộ, tuyệt đối không chứa khóa API.
   */
  const runCodeAnalysis = async (codeToAnalyze: string) => {
    const trimmed = codeToAnalyze.trim();

    // Kiểm tra ô nhập trống trước khi gọi API để tiết kiệm tài nguyên và báo nhắc ngay lập tức
    if (trimmed.length === 0) {
      setEmptyHint('Hãy dán mã C++ vào ô trên');
      setErrorMessage(null);
      return;
    }

    setEmptyHint(null);
    setErrorMessage(null);
    setIsAnalyzing(true);

    try {
      const response = await fetch('/api/analyze-code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code: codeToAnalyze }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        analysis?: CodeAnalysisResult;
        error?: string;
      };

      if (!response.ok || !payload.analysis) {
        throw new Error(
          payload.error ||
            'Không thể phân tích đoạn mã lúc này. Bạn vui lòng kiểm tra kết nối rồi bấm "Thử lại" nhé.',
        );
      }

      setAnalysisResult(payload.analysis);
    } catch (error: unknown) {
      const friendlyMessage =
        error instanceof Error && error.message
          ? error.message
          : 'Kết nối tới máy chủ bị gián đoạn. Bạn hãy bấm "Thử lại" sau giây lát nhé.';
      setErrorMessage(friendlyMessage);
    } finally {
      setIsAnalyzing(false);
    }
  };

  /*
   * Hàm xử lý khi bấm nút "Dùng mã mẫu": điền sẵn đoạn mã C++ số nguyên tố có lỗi phổ biến.
   */
  const handleUseSampleCode = () => {
    if (isAnalyzing) {
      return;
    }
    setCodeInput(SAMPLE_BUGGY_PRIME_CODE);
    setEmptyHint(null);
    setErrorMessage(null);
  };

  /*
   * Hàm xử lý khi bấm nút "Xóa": làm sạch ô nhập liệu và đưa vùng kết quả về trạng thái chờ ban đầu.
   */
  const handleClearAll = () => {
    if (isAnalyzing) {
      return;
    }
    setCodeInput('');
    setEmptyHint(null);
    setErrorMessage(null);
    setAnalysisResult(null);
  };

  /*
   * Hàm xử lý khi người học gửi biểu mẫu (bấm nút "Phân tích mã").
   */
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isAnalyzing) {
      return;
    }
    void runCodeAnalysis(codeInput);
  };

  /*
   * Hàm nạp đoạn mã C++ gợi ý từ AI (trong trường hợp người học dán nhầm văn bản không phải C++).
   */
  const handleLoadSuggestedCode = (suggestedCode: string) => {
    if (isAnalyzing || !suggestedCode.trim()) {
      return;
    }
    setCodeInput(suggestedCode);
    setEmptyHint(null);
    setErrorMessage(null);
    setAnalysisResult(null);
  };

  return (
    <div className="bg-slate-50">
      {/* PHẦN TIÊU ĐỀ TRANG */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <p className="text-sm font-medium text-blue-700">
            Sinh viên AI kèm học C++ · Giải thích dễ hiểu, không viết hộ cả bài
          </p>
          <h1 className="mt-2 text-balance text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Giải thích và sửa lỗi mã C++
          </h1>
          <p className="mt-2.5 max-w-3xl text-base leading-relaxed text-slate-600">
            Dán đoạn mã C++ của bạn vào khung bên dưới để Sinh viên AI tóm tắt mục đích chương
            trình, giải thích từng dòng lệnh bằng ngôn ngữ đơn giản và chỉ rõ lỗi kèm gợi ý tự sửa.
          </p>
        </div>
      </section>

      {/* BỐ CỤC 2 VÙNG ĐÁP ỨNG (TRÁI: Ô DÁN MÃ, PHẢI: KẾT QUẢ PHÂN TÍCH 3 PHẦN) */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* VÙNG TRÁI: Ô NHẬP MÃ C++ NHIỀU DÒNG & CÁC NÚT THAO TÁC */}
          <form
            onSubmit={handleSubmit}
            className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 lg:sticky lg:top-24 lg:col-span-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="cpp-code-editor" className="text-sm font-semibold text-slate-900">
                Đoạn mã C++ cần phân tích
              </label>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {lineCount} dòng
              </span>
            </div>

            {/* Ô nhập nhiều dòng dùng phông đơn cách JetBrains Mono để dán và đọc mã gọn gàng */}
            <textarea
              id="cpp-code-editor"
              rows={15}
              spellCheck={false}
              value={codeInput}
              disabled={isAnalyzing}
              onChange={(event) => {
                setCodeInput(event.target.value);
                if (emptyHint && event.target.value.trim().length > 0) {
                  setEmptyHint(null);
                }
              }}
              placeholder={`#include <iostream>\nusing namespace std;\n\nint main() {\n    // Dán mã C++ của bạn vào đây...\n    return 0;\n}`}
              className="mt-3 min-h-[280px] w-full resize-y rounded-xl border border-slate-300 bg-slate-900 p-4 font-mono text-[13px] leading-6 text-slate-100 placeholder:text-slate-500 transition-colors duration-150 focus:border-blue-600 focus:outline-none disabled:opacity-70"
            />

            {/* Dòng nhắc hiển thị đúng nguyên văn khi ô nhập đang trống */}
            {emptyHint && (
              <div
                role="alert"
                className="mt-3 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm font-medium text-amber-800"
              >
                <Info className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
                <span>{emptyHint}</span>
              </div>
            )}

            {/* Hàng nút thao tác: Phân tích mã, Dùng mã mẫu và Xóa */}
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="submit"
                disabled={isAnalyzing}
                className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:bg-blue-400"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Đang phân tích...</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" aria-hidden="true" />
                    <span>Phân tích mã</span>
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={isAnalyzing}
                onClick={handleUseSampleCode}
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-medium text-blue-800 whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-blue-300 hover:bg-blue-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <FileCode2 className="h-4 w-4" aria-hidden="true" />
                <span>Dùng mã mẫu</span>
              </button>

              {codeInput.length > 0 && (
                <button
                  type="button"
                  disabled={isAnalyzing}
                  onClick={handleClearAll}
                  aria-label="Xóa toàn bộ mã đang dán"
                  className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-600 whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>Xóa</span>
                </button>
              )}
            </div>

            <p className="mt-3 text-xs leading-relaxed text-slate-500">
              Mẹo: Bấm <strong className="font-medium text-slate-700">Dùng mã mẫu</strong> để nạp
              nhanh đoạn code kiểm tra số nguyên tố có sẵn một số lỗi phổ biến và xem Sinh viên AI
              chỉ lỗi như thế nào.
            </p>
          </form>

          {/* VÙNG PHẢI: KẾT QUẢ PHÂN TÍCH TỪ SINH VIÊN AI */}
          <div className="space-y-5 lg:col-span-7" aria-live="polite">
            {/* TRẠNG THÁI 1: ĐANG PHÂN TÍCH */}
            {isAnalyzing && (
              <div className="rounded-xl border border-blue-200 bg-white p-8 text-center">
                <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
                </div>
                <h2 className="mt-4 text-lg font-semibold text-slate-900">Đang phân tích...</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  Sinh viên AI đang đọc từng dòng mã C++ của bạn để giải thích và kiểm tra lỗi cú
                  pháp, lỗi logic.
                </p>
              </div>
            )}

            {/* TRẠNG THÁI 2: LỖI GỌI AI KÈM NÚT THỬ LẠI */}
            {!isAnalyzing && errorMessage && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-rose-900"
              >
                <div className="flex items-start gap-3">
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <h2 className="text-base font-semibold text-rose-900">
                      Không thể hoàn tất phân tích mã
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-rose-800">{errorMessage}</p>
                    <button
                      type="button"
                      onClick={() => void runCodeAnalysis(codeInput)}
                      className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg border border-rose-300 bg-white px-4 py-2 text-sm font-semibold text-rose-700 whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-rose-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      <span>Thử lại</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TRẠNG THÁI 3: NỘI DUNG DÁN VÀO KHÔNG PHẢI MÃ C++ */}
            {!isAnalyzing && !errorMessage && analysisResult && !analysisResult.isCppCode && (
              <div className="rounded-xl border border-amber-200 bg-white p-6">
                <div className="flex items-start gap-3">
                  <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <h2 className="text-lg font-bold text-slate-900">
                      Nội dung này chưa phải mã C++
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate-700">
                      {analysisResult.nonCppMessage ||
                        'Mình thấy nội dung bạn vừa dán chưa phải là mã nguồn C++. Công cụ này chỉ hỗ trợ giải thích và sửa lỗi mã C++ trong học tập thôi nhé!'}
                    </p>
                  </div>
                </div>

                {/* Hiển thị đoạn mã C++ đúng kiểu do AI đề xuất kèm nút nạp nhanh */}
                {analysisResult.suggestedCppCode && (
                  <div className="mt-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-900">
                        Đoạn mã C++ gợi ý bạn có thể thử:
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          handleLoadSuggestedCode(analysisResult.suggestedCppCode ?? '')
                        }
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-blue-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                      >
                        <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Dán mã gợi ý vào ô nhập</span>
                      </button>
                    </div>
                    <CodeBlock
                      title="Ví dụ mã C++ chuẩn để thử phân tích"
                      code={analysisResult.suggestedCppCode}
                    />
                  </div>
                )}
              </div>
            )}

            {/* TRẠNG THÁI 4: KẾT QUẢ PHÂN TÍCH MÃ C++ ĐẦY ĐỦ 3 PHẦN */}
            {!isAnalyzing && !errorMessage && analysisResult && analysisResult.isCppCode && (
              <>
                {/* PHẦN (1): ĐOẠN CODE NÀY LÀM GÌ? */}
                <article className="rounded-xl border border-slate-200 bg-white p-6">
                  <p className="font-mono text-xs font-medium text-blue-700 tabular-nums">
                    Phần 01.
                  </p>
                  <h2 className="mt-1 text-lg font-bold text-slate-900">
                    Đoạn code này làm gì?
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-700 sm:text-base">
                    {analysisResult.summary}
                  </p>
                </article>

                {/* PHẦN (2): GIẢI THÍCH TỪNG DÒNG */}
                <article className="rounded-xl border border-slate-200 bg-white p-6">
                  <p className="font-mono text-xs font-medium text-blue-700 tabular-nums">
                    Phần 02.
                  </p>
                  <h2 className="mt-1 text-lg font-bold text-slate-900">Giải thích từng dòng</h2>

                  {analysisResult.lineExplanations.length > 0 ? (
                    <ol className="mt-4 divide-y divide-slate-100">
                      {analysisResult.lineExplanations.map((item, index) => (
                        <li key={`${item.lineRef}-${index}`} className="py-3.5 first:pt-0 last:pb-0">
                          <div className="flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:gap-3">
                            <span className="font-mono text-xs font-semibold text-blue-700 whitespace-nowrap shrink-0 tabular-nums">
                              {item.lineRef}
                            </span>
                            {item.codeSnippet && (
                              <code className="overflow-x-auto rounded bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-800">
                                {item.codeSnippet}
                              </code>
                            )}
                          </div>
                          <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                            {item.explanation}
                          </p>
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <p className="mt-3 text-sm text-slate-600">
                      Chưa có chi tiết giải thích cho từng dòng. Bạn có thể bấm Phân tích mã lại để
                      thử.
                    </p>
                  )}
                </article>

                {/* PHẦN (3): LỖI VÀ CÁCH SỬA (HOẶC "KHÔNG PHÁT HIỆN LỖI") */}
                <article className="rounded-xl border border-slate-200 bg-white p-6">
                  <p className="font-mono text-xs font-medium text-blue-700 tabular-nums">
                    Phần 03.
                  </p>
                  <h2 className="mt-1 text-lg font-bold text-slate-900">Lỗi và cách sửa</h2>

                  {!analysisResult.hasErrors || analysisResult.errors.length === 0 ? (
                    <div className="mt-4 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
                      <CheckCircle2
                        className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-sm font-semibold text-emerald-900">
                          Không phát hiện lỗi
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-emerald-800">
                          Đoạn mã C++ của bạn hiện không có lỗi cú pháp hay lỗi logic rõ ràng. Làm
                          tốt lắm!
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 space-y-4">
                      {analysisResult.errors.map((errItem, index) => (
                        <div
                          key={`${errItem.lineRef}-${index}`}
                          className="rounded-xl border border-rose-200 bg-rose-50/50 p-4"
                        >
                          <div className="flex items-start gap-2.5">
                            <AlertTriangle
                              className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
                              aria-hidden="true"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-semibold text-slate-900">
                                <span className="mr-2 font-mono text-xs font-semibold text-rose-700 tabular-nums">
                                  {errItem.lineRef}
                                </span>
                                {errItem.errorTitle}
                              </p>
                              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                                <strong className="font-semibold text-slate-900">Nguyên nhân: </strong>
                                {errItem.reason}
                              </p>
                              <p className="mt-1.5 text-sm leading-relaxed text-blue-900">
                                <strong className="font-semibold text-blue-800">
                                  Gợi ý cách sửa:{' '}
                                </strong>
                                {errItem.fixGuidance}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              </>
            )}

            {/* TRẠNG THÁI CHỜ BAN ĐẦU KHI CHƯA BẤM PHÂN TÍCH */}
            {!isAnalyzing && !errorMessage && !analysisResult && (
              <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-blue-700">
                  <Code2 className="h-5 w-5" aria-hidden="true" />
                </div>

                <h2 className="mt-4 text-lg font-bold text-slate-900">
                  Sẵn sàng phân tích mã C++ cùng Sinh viên AI
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Sau khi bạn dán mã C++ vào ô bên cạnh (hoặc bấm <strong>Dùng mã mẫu</strong>) và
                  chọn <strong>Phân tích mã</strong>, kết quả sẽ được trình bày rõ ràng thành 3 phần:
                </p>

                <ol className="mt-5 space-y-3 text-sm text-slate-700">
                  <li className="flex items-start gap-3">
                    <span className="font-mono text-xs font-semibold text-blue-700 pt-0.5 tabular-nums">
                      01.
                    </span>
                    <span>
                      <strong className="font-semibold text-slate-900">Đoạn code này làm gì?</strong>{' '}
                      — Tóm tắt mục đích chương trình trong 2–3 câu ngắn gọn.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="font-mono text-xs font-semibold text-blue-700 pt-0.5 tabular-nums">
                      02.
                    </span>
                    <span>
                      <strong className="font-semibold text-slate-900">Giải thích từng dòng</strong>{' '}
                      — Diễn giải lần lượt từng lệnh bằng ngôn ngữ đơn giản cho người mới học.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="font-mono text-xs font-semibold text-blue-700 pt-0.5 tabular-nums">
                      03.
                    </span>
                    <span>
                      <strong className="font-semibold text-slate-900">Lỗi và cách sửa</strong> —
                      Chỉ rõ dòng lỗi, nguyên nhân và gợi ý tự sửa ngắn gọn (không viết hộ cả bài).
                    </span>
                  </li>
                </ol>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
