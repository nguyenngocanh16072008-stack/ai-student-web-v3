/*
 * File này xây dựng toàn bộ trang "Bài tập & Kiểm tra" (/bai-tap).
 * Nhiệm vụ: cung cấp 2 tab chính:
 * 1. Bài tập thực hành C++ (8 bài chuẩn, lọc Mức Dễ / Mức Trung bình, gợi ý từng bước tối đa 3 lần, AI nhận xét).
 * 2. Kiểm tra kiến thức (5 câu trắc nghiệm A/B/C/D do AI tạo kèm bộ dự phòng 10 câu, chấm điểm thang 10).
 */

import { useState } from 'react';
import { ClipboardCheck, Code2 } from 'lucide-react';
import { ExercisePracticeTab } from '../components/ExercisePracticeTab';
import { KnowledgeQuizTab } from '../components/KnowledgeQuizTab';

type PracticeTabKey = 'exercises' | 'quiz';

/*
 * Component PracticePage điều phối phần tiêu đề và 2 tab của trang Bài tập & Kiểm tra.
 */
export function PracticePage() {
  // Tab đang hiển thị ('exercises' mặc định khi vừa vào trang)
  const [activeTab, setActiveTab] = useState<PracticeTabKey>('exercises');
  // Chỉ khởi tạo Tab Trắc nghiệm khi người học bấm mở lần đầu để không gọi AI thừa
  const [hasOpenedQuizTab, setHasOpenedQuizTab] = useState(false);

  const handleSelectTab = (tab: PracticeTabKey) => {
    setActiveTab(tab);
    if (tab === 'quiz' && !hasOpenedQuizTab) {
      setHasOpenedQuizTab(true);
    }
  };

  return (
    <div className="bg-slate-50">
      {/* PHẦN TIÊU ĐỀ TRANG & THANH CHUYỂN 2 TAB */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 pt-10 pb-6 sm:px-6 lg:px-8">
          <p className="text-sm font-medium text-blue-700">
            Thực hành chủ động · Số nguyên tố & Vòng lặp C++
          </p>
          <h1 className="mt-2 text-balance text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Bài tập & Kiểm tra
          </h1>
          <p className="mt-2.5 max-w-3xl text-base leading-relaxed text-slate-600">
            Rèn kỹ năng tự viết mã C++ qua 8 bài tập phân mức kèm gợi ý từng bước và nhận xét từ
            Sinh viên AI, sau đó tự đánh giá lại kiến thức bằng bài trắc nghiệm 5 câu chấm điểm
            thang 10.
          </p>

          {/* Thanh chuyển đổi 2 tab chuẩn accessibility */}
          <div
            role="tablist"
            aria-label="Chế độ luyện tập và kiểm tra"
            className="mt-6 inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1"
          >
            <button
              id="tab-exercises"
              role="tab"
              type="button"
              aria-selected={activeTab === 'exercises'}
              aria-controls="panel-exercises"
              onClick={() => handleSelectTab('exercises')}
              className={`inline-flex min-h-10 items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                activeTab === 'exercises'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Code2 className="h-4 w-4" aria-hidden="true" />
              <span>Bài tập thực hành C++</span>
            </button>

            <button
              id="tab-quiz"
              role="tab"
              type="button"
              aria-selected={activeTab === 'quiz'}
              aria-controls="panel-quiz"
              onClick={() => handleSelectTab('quiz')}
              className={`inline-flex min-h-10 items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                activeTab === 'quiz'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
              <span>Kiểm tra kiến thức</span>
            </button>
          </div>
        </div>
      </section>

      {/* NỘI DUNG TƯƠNG ỨNG VỚI 2 TAB (GIỮ NGUYÊN BÀI LÀM NHÁP KHI ĐỔI TAB) */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div
          id="panel-exercises"
          role="tabpanel"
          aria-labelledby="tab-exercises"
          className={activeTab === 'exercises' ? 'block' : 'hidden'}
        >
          <ExercisePracticeTab />
        </div>

        <div
          id="panel-quiz"
          role="tabpanel"
          aria-labelledby="tab-quiz"
          className={activeTab === 'quiz' ? 'block' : 'hidden'}
        >
          {hasOpenedQuizTab && <KnowledgeQuizTab />}
        </div>
      </section>
    </div>
  );
}
