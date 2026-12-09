/*
 * File này xây dựng phần chân trang (Footer) dùng chung cho tất cả 5 trang của website.
 * Nhiệm vụ: hiển thị thông tin bản quyền học thuật của dự án nhóm theo đúng yêu cầu.
 */

/*
 * Component Footer hiển thị dòng thông tin dự án nhóm ở cuối trang web.
 */
export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-8 text-center sm:px-6 lg:px-8">
        {/* Thông tin dự án nhóm theo đúng nguyên văn yêu cầu đề bài */}
        <p className="text-sm text-slate-600">
          Dự án nhóm – Khoa CNTT, Trường ĐH Khoa học – ĐH Huế, Khóa 50
        </p>
      </div>
    </footer>
  );
}
