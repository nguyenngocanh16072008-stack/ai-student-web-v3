/*
 * File này xử lý việc hiển thị nội dung tin nhắn trong Phòng chat AI.
 * Nhiệm vụ: tách các đoạn mã nguồn (```cpp ... ```) để hiển thị trong khung nền tối,
 * tô màu cú pháp C++ trực quan, cung cấp nút "Sao chép mã" và định dạng văn bản gạch đầu dòng.
 */

import { useState, type ReactNode } from 'react'; // Hook quản lý trạng thái "Đã sao chép" và kiểu phần tử React
import katex from 'katex'; // Thư viện hiển thị công thức toán học LaTeX sắc nét
import { Check, Copy } from 'lucide-react'; // Biểu tượng sao chép và dấu tích xác nhận

// Kiểu dữ liệu đại diện cho một khối nội dung sau khi tách văn bản, mã nguồn và công thức toán khối
interface MessageSegment {
  type: 'text' | 'code' | 'mathBlock'; // Phân biệt đoạn văn bản thường, khối code và công thức toán khối
  content: string; // Nội dung văn bản, mã nguồn hoặc biểu thức LaTeX
  language?: string; // Ngôn ngữ lập trình của khối code (ví dụ: cpp)
}

// Khai báo thuộc tính đầu vào cho component ChatMessageContent
interface ChatMessageContentProps {
  text: string; // Toàn bộ nội dung văn bản/markdown của tin nhắn
  isUserMessage?: boolean; // Đánh dấu tin nhắn của người học (nền xanh chữ trắng) hay của AI (nền trắng chữ tối)
}

// Tập hợp các từ khóa điều khiển cơ bản trong C++ để tô màu nổi bật
const CPP_CONTROL_KEYWORDS = new Set([
  'if',
  'else',
  'for',
  'while',
  'do',
  'switch',
  'case',
  'default',
  'break',
  'continue',
  'return',
  'using',
  'namespace',
  'const',
  'struct',
  'class',
  'public',
  'private',
  'true',
  'false',
]);

// Tập hợp các kiểu dữ liệu và đối tượng nhập/xuất phổ biến trong C++ cơ bản
const CPP_TYPE_KEYWORDS = new Set([
  'int',
  'long',
  'short',
  'float',
  'double',
  'char',
  'bool',
  'void',
  'string',
  'auto',
  'size_t',
  'unsigned',
  'signed',
  'std',
  'cin',
  'cout',
  'endl',
  'sqrt',
  'abs',
  'main',
]);

/*
 * Hàm tách các công thức toán khối ($$...$$ hoặc \[...\]) bên trong một đoạn văn bản không phải mã nguồn.
 */
function splitTextAndMathBlocks(textChunk: string): MessageSegment[] {
  const result: MessageSegment[] = [];
  const mathBlockRegex = /\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null = mathBlockRegex.exec(textChunk);

  while (match !== null) {
    if (match.index > lastIndex) {
      result.push({
        type: 'text',
        content: textChunk.slice(lastIndex, match.index),
      });
    }

    const formula = (match[1] ?? match[2] ?? '').trim();
    if (formula) {
      result.push({
        type: 'mathBlock',
        content: formula,
      });
    }

    lastIndex = mathBlockRegex.lastIndex;
    match = mathBlockRegex.exec(textChunk);
  }

  if (lastIndex < textChunk.length) {
    result.push({
      type: 'text',
      content: textChunk.slice(lastIndex),
    });
  }

  return result;
}

/*
 * Hàm tách nội dung tin nhắn thành danh sách các khối văn bản thường, khối công thức toán và khối mã ```...```.
 * Khối mã luôn được tách trước tiên để ký tự $ trong code không bao giờ bị nhận nhầm thành công thức toán.
 */
function parseMessageSegments(rawText: string): MessageSegment[] {
  const segments: MessageSegment[] = [];
  // Biểu thức chính quy tìm các khối mã được bọc bởi 3 dấu nháy ngược ```
  const codeBlockRegex = /```([a-zA-Z0-9_+#-]*)\n?([\s\S]*?)```/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null = codeBlockRegex.exec(rawText);

  while (match !== null) {
    // Lưu phần văn bản (và tách công thức toán khối nếu có) nằm trước khối code
    if (match.index > lastIndex) {
      segments.push(...splitTextAndMathBlocks(rawText.slice(lastIndex, match.index)));
    }

    // Lưu khối code cùng tên ngôn ngữ (mặc định hiển thị C++ nếu không ghi rõ)
    segments.push({
      type: 'code',
      language: match[1] ? match[1].trim() : 'cpp',
      content: match[2].replace(/\n$/, ''),
    });

    lastIndex = codeBlockRegex.lastIndex;
    match = codeBlockRegex.exec(rawText);
  }

  // Lưu phần văn bản còn lại sau khối code cuối cùng
  if (lastIndex < rawText.length) {
    segments.push(...splitTextAndMathBlocks(rawText.slice(lastIndex)));
  }

  return segments;
}

/*
 * Component MathFormula hiển thị một biểu thức LaTeX bằng KaTeX ở chế độ an toàn (trust: false).
 */
function MathFormula({
  expression,
  displayMode = false,
}: {
  expression: string;
  displayMode?: boolean;
}) {
  const renderedHtml = katex.renderToString(expression, {
    displayMode,
    throwOnError: false,
    strict: false,
    trust: false,
  });

  if (displayMode) {
    return (
      <div
        className="my-2 overflow-x-auto"
        // KaTeX với trust: false chỉ xuất thẻ toán học an toàn từ biểu thức LaTeX
        dangerouslySetInnerHTML={{ __html: renderedHtml }}
      />
    );
  }

  return (
    <span
      className="inline-block align-baseline"
      // KaTeX với trust: false chỉ xuất thẻ toán học an toàn từ biểu thức LaTeX
      dangerouslySetInnerHTML={{ __html: renderedHtml }}
    />
  );
}

/*
 * Hàm tô màu cú pháp C++ cho từng đoạn mã bằng React thuần (an toàn, không dùng innerHTML).
 * Phân biệt chú thích, chỉ thị #include, chuỗi ký tự, số và các từ khóa C++.
 */
function highlightCppCode(code: string): ReactNode[] {
  // Biểu thức chính quy nhận diện theo thứ tự ưu tiên: chú thích, chuỗi, chỉ thị #, từ khóa, số
  const tokenRegex =
    /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|#[a-zA-Z_]+|\b\d+(?:\.\d+)?\b|\b[a-zA-Z_][a-zA-Z0-9_]*\b|<[a-zA-Z0-9_./]+>)/g;

  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null = tokenRegex.exec(code);
  let keyCounter = 0;

  while (match !== null) {
    // Giữ nguyên các ký tự dấu câu, toán tử, khoảng trắng nằm giữa các token
    if (match.index > lastIndex) {
      nodes.push(code.slice(lastIndex, match.index));
    }

    const token = match[0];
    let tokenClassName = 'text-slate-100';

    if (token.startsWith('//') || token.startsWith('/*')) {
      // Chú thích tiếng Việt / tiếng Anh trong code
      tokenClassName = 'text-slate-400 italic';
    } else if (token.startsWith('#')) {
      // Chỉ thị tiền xử lý như #include, #define
      tokenClassName = 'text-amber-300';
    } else if (token.startsWith('"') || token.startsWith("'") || token.startsWith('<')) {
      // Chuỗi ký tự hoặc tên thư viện như <iostream>, <cmath>
      tokenClassName = 'text-emerald-300';
    } else if (/^\d/.test(token)) {
      // Hằng số (số nguyên, số thực)
      tokenClassName = 'text-orange-300';
    } else if (CPP_CONTROL_KEYWORDS.has(token)) {
      // Từ khóa điều khiển luồng (if, else, for, while, return...)
      tokenClassName = 'text-sky-300 font-medium';
    } else if (CPP_TYPE_KEYWORDS.has(token)) {
      // Kiểu dữ liệu và hàm/đối tượng quen thuộc (int, bool, cin, cout, sqrt...)
      tokenClassName = 'text-indigo-300';
    }

    nodes.push(
      <span key={`tok-${keyCounter++}`} className={tokenClassName}>
        {token}
      </span>,
    );

    lastIndex = tokenRegex.lastIndex;
    match = tokenRegex.exec(code);
  }

  // Thêm phần ký tự cuối cùng của đoạn code (nếu còn)
  if (lastIndex < code.length) {
    nodes.push(code.slice(lastIndex));
  }

  return nodes;
}

/*
 * Component CodeBlock hiển thị một đoạn mã trong khung nền tối, có nhãn ngôn ngữ và nút "Sao chép mã".
 */
function CodeBlock({ code, language }: { code: string; language?: string }) {
  // Lưu trạng thái vừa sao chép thành công để hiển thị chữ "Đã sao chép" trong 2 giây
  const [isCopied, setIsCopied] = useState(false);

  /*
   * Hàm sao chép toàn bộ mã nguồn vào bộ nhớ tạm (clipboard) của người dùng.
   * Có kèm phương án dự phòng bằng thẻ textarea ẩn phòng trường hợp trình duyệt hạn chế Clipboard API.
   */
  const handleCopyCode = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(code);
      } else {
        const helperTextarea = document.createElement('textarea');
        helperTextarea.value = code;
        helperTextarea.setAttribute('readonly', '');
        helperTextarea.style.position = 'fixed';
        helperTextarea.style.opacity = '0';
        document.body.appendChild(helperTextarea);
        helperTextarea.select();
        document.execCommand('copy');
        document.body.removeChild(helperTextarea);
      }

      setIsCopied(true);
      window.setTimeout(() => setIsCopied(false), 2000);
    } catch {
      // Nếu sao chép thất bại, giữ nguyên trạng thái nút để người dùng có thể bôi đen thủ công
      setIsCopied(false);
    }
  };

  // Định dạng tên ngôn ngữ hiển thị ở thanh trên cùng của khung code
  const displayLanguage =
    !language || language.toLowerCase() === 'cpp' || language.toLowerCase() === 'c++'
      ? 'C++'
      : language.toUpperCase();

  return (
    <div className="my-3 overflow-hidden rounded-lg border border-slate-800 bg-slate-900 text-left">
      {/* Thanh tiêu đề nhỏ phía trên khung code chứa tên ngôn ngữ và nút "Sao chép mã" */}
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/70 px-3.5 py-2">
        <span className="font-mono text-xs font-medium text-slate-300">{displayLanguage}</span>

        <button
          type="button"
          onClick={handleCopyCode}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-100 whitespace-nowrap transition-colors duration-150 hover:border-blue-400 hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
        >
          {isCopied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              <span>Đã sao chép</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 text-slate-300" aria-hidden="true" />
              <span>Sao chép mã</span>
            </>
          )}
        </button>
      </div>

      {/* Vùng hiển thị mã nguồn có tô màu cú pháp và thanh cuộn ngang khi dòng code dài */}
      <pre className="m-0 overflow-x-auto p-4 font-mono text-[13px] leading-6 text-slate-100">
        <code>{highlightCppCode(code)}</code>
      </pre>
    </div>
  );
}

/*
 * Hàm tách riêng các công thức toán nội tuyến ($...$ hoặc \(...\)) trong một chuỗi văn bản thường.
 */
function renderInlineMathTokens(text: string, keyPrefix: string): ReactNode[] {
  const mathRegex = /(?<!\\)\$([^$\n]+?)(?<!\\)\$|\\\(([^)\n]+?)\\\)/g;
  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null = mathRegex.exec(text);
  let counter = 0;

  while (match !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    const expr = (match[1] ?? match[2] ?? '').trim();
    if (expr) {
      parts.push(
        <MathFormula key={`${keyPrefix}-math-${counter++}`} expression={expr} displayMode={false} />,
      );
    } else {
      parts.push(match[0]);
    }

    lastIndex = mathRegex.lastIndex;
    match = mathRegex.exec(text);
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

/*
 * Hàm định dạng các phần tử nội tuyến trong một dòng chữ:
 * `mã ngắn` (ưu tiên cao nhất), công thức toán $...$ / \(...\), **in đậm** và *in nghiêng*.
 */
function renderInlineMarkdown(line: string, isUserMessage: boolean): ReactNode[] {
  const inlineRegex =
    /(`[^`]+`|(?<!\\)\$[^$\n]+?(?<!\\)\$|\\\([^)\n]+?\\\)|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null = inlineRegex.exec(line);
  let keyCounter = 0;

  while (match !== null) {
    if (match.index > lastIndex) {
      parts.push(line.slice(lastIndex, match.index));
    }

    const token = match[0];
    if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code
          key={`in-${keyCounter++}`}
          className={`rounded px-1.5 py-0.5 font-mono text-[12.5px] ${
            isUserMessage
              ? 'bg-blue-800/80 text-blue-50'
              : 'bg-slate-100 text-blue-800 border border-slate-200'
          }`}
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith('$') && token.endsWith('$')) {
      const expr = token.slice(1, -1).trim();
      parts.push(
        expr ? (
          <MathFormula key={`in-${keyCounter++}`} expression={expr} displayMode={false} />
        ) : (
          token
        ),
      );
    } else if (token.startsWith('\\(') && token.endsWith('\\)')) {
      const expr = token.slice(2, -2).trim();
      parts.push(
        expr ? (
          <MathFormula key={`in-${keyCounter++}`} expression={expr} displayMode={false} />
        ) : (
          token
        ),
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      const innerText = token.slice(2, -2);
      parts.push(
        <strong key={`in-${keyCounter++}`} className="font-semibold">
          {renderInlineMathTokens(innerText, `bold-${keyCounter}`)}
        </strong>,
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      const innerText = token.slice(1, -1);
      parts.push(
        <em key={`in-${keyCounter++}`} className="italic">
          {renderInlineMathTokens(innerText, `italic-${keyCounter}`)}
        </em>,
      );
    }

    lastIndex = inlineRegex.lastIndex;
    match = inlineRegex.exec(line);
  }

  if (lastIndex < line.length) {
    parts.push(line.slice(lastIndex));
  }

  return parts;
}

/*
 * Hàm hiển thị một đoạn văn bản Markdown gồm các dòng bình thường, tiêu đề ngắn và danh sách gạch đầu dòng.
 */
function renderFormattedTextBlock(blockText: string, isUserMessage: boolean): ReactNode {
  const lines = blockText.split('\n');
  const elements: ReactNode[] = [];
  let bulletItems: string[] = [];
  let blockKey = 0;

  // Đẩy danh sách gạch đầu dòng đang gom dở ra thành thẻ <ul>
  const flushBullets = () => {
    if (bulletItems.length === 0) return;
    elements.push(
      <ul key={`ul-${blockKey++}`} className="my-2 list-disc space-y-1.5 pl-5">
        {bulletItems.map((itemText, idx) => (
          <li key={`li-${idx}`} className="leading-relaxed">
            {renderInlineMarkdown(itemText, isUserMessage)}
          </li>
        ))}
      </ul>,
    );
    bulletItems = [];
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();

    // Bỏ qua dòng trống liên tiếp nhưng kết thúc danh sách gạch đầu dòng trước đó
    if (trimmed.length === 0) {
      flushBullets();
      continue;
    }

    // Dòng bắt đầu bằng "- " hoặc "* " được gom thành danh sách gạch đầu dòng
    if (/^[-*]\s+/.test(trimmed)) {
      bulletItems.push(trimmed.replace(/^[-*]\s+/, ''));
      continue;
    }

    // Nếu gặp dòng thường hoặc tiêu đề thì xuất danh sách trước đó rồi mới hiển thị dòng hiện tại
    flushBullets();

    // Hỗ trợ tiêu đề ngắn dạng ### hoặc ## mà AI hay dùng để chia mục
    if (/^#{1,3}\s+/.test(trimmed)) {
      const headingText = trimmed.replace(/^#{1,3}\s+/, '');
      elements.push(
        <p
          key={`h-${blockKey++}`}
          className={`mt-3 mb-1.5 font-semibold ${
            isUserMessage ? 'text-white' : 'text-slate-900'
          }`}
        >
          {renderInlineMarkdown(headingText, isUserMessage)}
        </p>,
      );
      continue;
    }

    // Đoạn văn bản thông thường
    elements.push(
      <p key={`p-${blockKey++}`} className="my-1.5 leading-relaxed">
        {renderInlineMarkdown(trimmed, isUserMessage)}
      </p>,
    );
  }

  flushBullets();

  return <div>{elements}</div>;
}

/*
 * Component chính ChatMessageContent kết hợp văn bản đã định dạng và các khung mã C++ nền tối.
 */
export function ChatMessageContent({
  text,
  isUserMessage = false,
}: ChatMessageContentProps) {
  const segments = parseMessageSegments(text);

  return (
    <div className="space-y-1 text-sm break-words">
      {segments.map((segment, index) => {
        if (segment.type === 'code') {
          return (
            <CodeBlock
              key={`seg-${index}`}
              code={segment.content}
              language={segment.language}
            />
          );
        }
        if (segment.type === 'mathBlock') {
          return (
            <MathFormula
              key={`seg-${index}`}
              expression={segment.content}
              displayMode={true}
            />
          );
        }
        return (
          <div key={`seg-${index}`}>
            {renderFormattedTextBlock(segment.content, isUserMessage)}
          </div>
        );
      })}
    </div>
  );
}
