/*
 * File này xây dựng thành phần khung hiển thị mã nguồn C++ nền tối dùng chung (CodeBlock).
 * Nhiệm vụ: hiển thị mã C++ bằng phông đơn cách dễ đọc, đánh số dòng, tô sáng nhẹ cú pháp
 * cùng chú thích tiếng Việt và tích hợp nút "Sao chép mã" tự đổi thành "Đã sao chép" trong 2 giây.
 */

import { useEffect, useRef, useState } from 'react'; // Hook quản lý trạng thái sao chép và hẹn giờ 2 giây
import { Check, Copy } from 'lucide-react'; // Biểu tượng sao chép và dấu tích xác nhận

// Khai báo thuộc tính đầu vào cho thành phần CodeBlock
interface CodeBlockProps {
  title?: string; // Tiêu đề ngắn mô tả đoạn mã ở thanh đầu khung
  code: string; // Nội dung mã nguồn C++ cần hiển thị
  languageLabel?: string; // Nhãn ngôn ngữ hiển thị nhẹ ở góc trái (mặc định: C++)
}

// Tập từ khóa C++ cơ bản dùng để tô sáng nhẹ, giúp sinh viên năm nhất dễ nhận diện cấu trúc lệnh
const CPP_KEYWORDS = new Set([
  'bool',
  'break',
  'char',
  'const',
  'continue',
  'double',
  'else',
  'false',
  'float',
  'for',
  'if',
  'int',
  'long',
  'namespace',
  'return',
  'std',
  'string',
  'true',
  'using',
  'void',
  'while',
]);

/*
 * Hàm sao chép văn bản vào bộ nhớ tạm (Clipboard) an toàn cho mọi trình duyệt.
 * Ưu tiên dùng navigator.clipboard và tự động chuyển sang phương án dự phòng nếu cần.
 */
async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Chuyển sang phương án dự phòng bằng thẻ textarea tạm bên dưới
  }

  try {
    const tempTextarea = document.createElement('textarea');
    tempTextarea.value = text;
    tempTextarea.setAttribute('readonly', '');
    tempTextarea.style.position = 'fixed';
    tempTextarea.style.opacity = '0';
    document.body.appendChild(tempTextarea);
    tempTextarea.select();
    const succeeded = document.execCommand('copy');
    document.body.removeChild(tempTextarea);
    return succeeded;
  } catch {
    return false;
  }
}

/*
 * Hàm tách một dòng mã C++ thành phần lệnh (codePart) và phần chú thích '//' (commentPart).
 * Bỏ qua dấu '//' nếu nó nằm bên trong chuỗi ký tự đặt trong ngoặc kép.
 */
function splitCppLineAndComment(line: string): { codePart: string; commentPart: string } {
  let inDoubleQuotes = false;

  for (let index = 0; index < line.length - 1; index += 1) {
    const currentChar = line[index];
    const prevChar = index > 0 ? line[index - 1] : '';

    if (currentChar === '"' && prevChar !== '\\') {
      inDoubleQuotes = !inDoubleQuotes;
    }

    if (!inDoubleQuotes && currentChar === '/' && line[index + 1] === '/') {
      return {
        codePart: line.slice(0, index),
        commentPart: line.slice(index),
      };
    }
  }

  return { codePart: line, commentPart: '' };
}

/*
 * Hàm tô sáng nhẹ phần câu lệnh C++ trên một dòng (chỉ thị #include, chuỗi, từ khóa, con số).
 * Giữ màu sắc hài hòa, độ tương phản cao trên nền tối để không gây chói mắt.
 */
function renderHighlightedCodePart(codePart: string) {
  // Nếu dòng bắt đầu bằng chỉ thị tiền xử lý (#include, #define...) thì tô màu riêng cho dễ nhìn
  if (/^\s*#\w+/.test(codePart)) {
    return <span className="text-indigo-300">{codePart}</span>;
  }

  // Tách phần lệnh theo chuỗi ngoặc kép, từ khóa/tên biến hoặc con số
  const tokens = codePart.split(/("[^"]*"|\b[A-Za-z_]\w*\b|\b\d+\b)/g);

  return tokens.map((token, tokenIndex) => {
    if (!token) {
      return null;
    }
    if (token.startsWith('"') && token.endsWith('"')) {
      return (
        <span key={tokenIndex} className="text-amber-300">
          {token}
        </span>
      );
    }
    if (CPP_KEYWORDS.has(token)) {
      return (
        <span key={tokenIndex} className="font-medium text-sky-300">
          {token}
        </span>
      );
    }
    if (/^\d+$/.test(token)) {
      return (
        <span key={tokenIndex} className="text-emerald-300">
          {token}
        </span>
      );
    }
    return <span key={tokenIndex}>{token}</span>;
  });
}

/*
 * Component CodeBlock hiển thị khung mã nguồn C++ nền tối kèm nút sao chép đổi trạng thái trong 2 giây.
 */
export function CodeBlock({ title, code, languageLabel = 'C++' }: CodeBlockProps) {
  // Trạng thái cho biết người dùng vừa bấm sao chép thành công hay chưa
  const [isCopied, setIsCopied] = useState(false);
  // Lưu tham chiếu bộ hẹn giờ 2 giây để dọn dẹp sạch khi bấm lặp lại hoặc rời trang
  const resetTimerRef = useRef<number | null>(null);

  // Dọn bộ hẹn giờ khi component bị gỡ khỏi giao diện để tránh rò rỉ bộ nhớ
  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  /*
   * Hàm xử lý khi người dùng bấm nút "Sao chép mã".
   * Sao chép toàn bộ mã nguồn và chuyển chữ trên nút sang "Đã sao chép" trong đúng 2 giây.
   */
  const handleCopyCode = async () => {
    const copied = await copyTextToClipboard(code);
    if (!copied) {
      return;
    }

    setIsCopied(true);

    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
    }

    resetTimerRef.current = window.setTimeout(() => {
      setIsCopied(false);
      resetTimerRef.current = null;
    }, 2000);
  };

  // Tách mã thành từng dòng để đánh số dòng gọn gàng và tô sáng riêng phần chú thích tiếng Việt
  const lines = code.replace(/\r\n/g, '\n').split('\n');

  return (
    <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
      {/* Thanh tiêu đề tối của khung mã chứa nhãn ngôn ngữ, tên ví dụ và nút Sao chép mã */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-950/70 px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2 text-xs text-slate-300">
          <span className="font-mono font-medium text-sky-300">{languageLabel}</span>
          {title && (
            <>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span className="truncate text-slate-300">{title}</span>
            </>
          )}
        </div>

        {/* Nút sao chép mã: đổi thành "Đã sao chép" trong 2 giây sau khi bấm */}
        <button
          type="button"
          onClick={() => void handleCopyCode()}
          aria-live="polite"
          className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
            isCopied
              ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
              : 'border-slate-700 bg-slate-800 text-slate-200 hover:border-slate-600 hover:bg-slate-700 hover:text-white'
          }`}
        >
          {isCopied ? (
            <>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Đã sao chép</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sao chép mã</span>
            </>
          )}
        </button>
      </div>

      {/* Vùng mã nguồn nền tối cuộn ngang an toàn trên màn hình điện thoại */}
      <div className="overflow-x-auto p-4 font-mono text-[13px] leading-6 tracking-[0.01em] text-slate-100 sm:text-sm sm:leading-6">
        <pre className="m-0">
          <code>
            {lines.map((line, index) => {
              const { codePart, commentPart } = splitCppLineAndComment(line);

              return (
                <div key={index} className="flex">
                  {/* Cột số dòng cố định chiều rộng, không bị bôi đen khi quét chuột thủ công */}
                  <span
                    aria-hidden="true"
                    className="mr-4 inline-block w-7 shrink-0 select-none text-right text-slate-500 tabular-nums"
                  >
                    {index + 1}
                  </span>
                  <span className="whitespace-pre">
                    {renderHighlightedCodePart(codePart)}
                    {commentPart && <span className="text-slate-400 italic">{commentPart}</span>}
                    {line.length === 0 ? ' ' : null}
                  </span>
                </div>
              );
            })}
          </code>
        </pre>
      </div>
    </div>
  );
}
