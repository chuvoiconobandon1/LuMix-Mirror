/* =====================================================================
   LuMix Mirror — Tạo bảng điểm PDF ngay trong trình duyệt.
   Không gửi dữ liệu đi đâu. Thư viện và font chỉ tải khi bấm "Tải về".
   ===================================================================== */
(function () {
  const MARGIN = 16;
  const COLORS = { ink: [17, 24, 39], muted: [107, 114, 128], primary: [79, 70, 229], line: [229, 231, 235] };
  const STATUS_COLORS = {
    good: [22, 101, 52],
    warn: [146, 64, 14],
    bad: [153, 27, 27],
    none: [71, 85, 105],
  };

  /* ---------- Tải thư viện khi cần ---------- */
  let libraryPromise = null;
  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const el = document.createElement('script');
      el.src = src;
      el.onload = resolve;
      el.onerror = () => { el.remove(); reject(new Error(`Không tải được ${src}`)); };
      document.head.appendChild(el);
    });
  }
  function loadLibrary() {
    libraryPromise = libraryPromise || (async () => {
      await loadScript('vendor/jspdf.umd.min.js');
      await loadScript('vendor/jspdf.plugin.autotable.min.js');
      await loadScript('vendor/pdf-fonts.js');
    })().catch((err) => { libraryPromise = null; throw err; });
    return libraryPromise;
  }

  /* ---------- Tiện ích ---------- */
  // Gộp dấu tiếng Việt về một ký tự, bỏ emoji mà font không có
  const clean = (v) => String(v ?? '').normalize('NFC').replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, (c) => ('✓✗↔'.includes(c) ? c : '')).trim();

  function slug(text) {
    return String(text)
      .replace(/[đĐ]/g, 'd')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .slice(0, 40)
      .replace(/^-+|-+$/g, '');
  }
  const pad = (n) => String(n).padStart(2, '0');

  // "Ngữ văn 6 · Bài học đường đời đầu tiên" -> bai-hoc-duong-doi-dau-tien
  function fileName(kind, topicTitle, attempt, date, ext) {
    const topic = slug(String(topicTitle).split(/[·—]/).pop()) || 'bai-luyen';
    const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
    return ['lumix', kind, topic, attempt ? `lan-${attempt}` : '', day].filter(Boolean).join('-') + `.${ext}`;
  }

  /* ---------- Khung trang ---------- */
  function createPage(title, meta) {
    const doc = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' });
    ['normal', 'bold'].forEach((style) => {
      doc.addFileToVFS(`lumix-${style}.ttf`, window.LUMIX_PDF_FONTS[style]);
      doc.addFont(`lumix-${style}.ttf`, 'LuMix', style);
    });
    const width = doc.internal.pageSize.getWidth() - MARGIN * 2;
    const bottom = doc.internal.pageSize.getHeight() - 20;
    let y = MARGIN; // mép trên của dòng kế tiếp

    const room = (h) => { if (y + h > bottom) { doc.addPage(); y = MARGIN; } };
    const write = (value, { size = 10.5, style = 'normal', color = COLORS.ink, indent = 0, after = 1.5 } = {}) => {
      const apply = () => { doc.setFont('LuMix', style); doc.setFontSize(size); doc.setTextColor(...color); };
      apply();
      const lineHeight = size * 0.3528 * 1.5;
      clean(value).split('\n').flatMap((p) => doc.splitTextToSize(p, width - indent)).forEach((line) => {
        room(lineHeight);
        apply();
        doc.text(line, MARGIN + indent, y + size * 0.3528 * 1.1);
        y += lineHeight;
      });
      y += after;
    };
    const page = {
      write,
      heading(value) {
        y += 4;
        room(18);
        write(value, { size: 12.5, style: 'bold', color: COLORS.primary, after: 1 });
      },
      list(items, fallback) {
        const rows = (items || []).filter(Boolean);
        (rows.length ? rows : [fallback]).forEach((item) => {
          room(6);
          doc.setFont('LuMix', 'normal');
          doc.setFontSize(10.5);
          doc.setTextColor(...COLORS.ink);
          doc.text('•', MARGIN + 1, y + 10.5 * 0.3528 * 1.1);
          write(item, { indent: 5, after: 0.6 });
        });
      },
      table(head, rows, widths, statusColumn) {
        doc.autoTable({
          startY: y,
          margin: { left: MARGIN, right: MARGIN, top: MARGIN, bottom: 20 },
          head: [head.map(clean)],
          body: rows.map((r) => r.cells.map(clean)),
          theme: 'grid',
          rowPageBreak: 'avoid',
          styles: { font: 'LuMix', fontSize: 9.5, cellPadding: 2.4, textColor: COLORS.ink, lineColor: COLORS.line, lineWidth: 0.2, overflow: 'linebreak' },
          headStyles: { font: 'LuMix', fontStyle: 'bold', fillColor: [238, 242, 255], textColor: COLORS.primary },
          columnStyles: Object.fromEntries(widths.map((w, i) => [i, { cellWidth: w * width }])),
          didParseCell: (d) => {
            if (d.section !== 'body' || d.column.index !== statusColumn) return;
            d.cell.styles.fontStyle = 'bold';
            d.cell.styles.textColor = STATUS_COLORS[rows[d.row.index].tone] || COLORS.ink;
          },
        });
        y = doc.lastAutoTable.finalY + 6;
      },
      save(name) {
        const total = doc.getNumberOfPages();
        for (let i = 1; i <= total; i += 1) {
          doc.setPage(i);
          doc.setFont('LuMix', 'normal');
          doc.setFontSize(8.5);
          doc.setTextColor(...COLORS.muted);
          const footY = doc.internal.pageSize.getHeight() - 10;
          doc.text('Kết quả do AI phân tích, dùng để tham khảo khi tự học.', MARGIN, footY);
          doc.text(`Trang ${i}/${total}`, MARGIN + width, footY, { align: 'right' });
        }
        doc.save(name);
      },
    };

    write('LuMix Mirror', { size: 10, style: 'bold', color: COLORS.primary, after: 2 });
    write(title, { size: 18, style: 'bold', after: 2 });
    meta.forEach(([k, v]) => write(`${k}: ${v}`, { after: 0.2 }));
    write('Họ và tên: ................................................................', { after: 4 });
    doc.setTextColor(...COLORS.ink);
    return page;
  }

  const formatDate = (d) =>
    `${pad(d.getHours())}:${pad(d.getMinutes())}, ${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
  const toneOf = (status) =>
    ({ full: 'good', paraphrase: 'good', correct: 'good', partial: 'warn', wrong: 'bad' }[status] || 'none');

  /* ---------- Bảng điểm bài nói ---------- */
  async function downloadGrading(ev) {
    await loadLibrary();
    const date = new Date(ev.id);
    const page = createPage('Bảng điểm bài nói', [
      ['Chủ đề', ev.topicTitle],
      ['Lần nói', ev.attemptNumber],
      ['Thời gian chấm', formatDate(date)],
    ]);
    page.write(`${ev.overallScore.toFixed(1)} / 10`, { size: 24, style: 'bold', color: COLORS.primary, after: 0 });
    page.write(`Mức độ hiểu bài: ${ev.understandingPercent}%`, { style: 'bold' });
    page.write(ev.summary);

    page.heading('Điểm theo rubric');
    const r = ev.rubric;
    page.table(['Tiêu chí', 'Điểm'], [
      { cells: ['Độ chính xác kiến thức', `${r.accuracy.toFixed(1)} / 4`] },
      { cells: ['Đầy đủ các ý chính', `${r.completeness.toFixed(1)} / 3`] },
      { cells: ['Giải thích và làm rõ', `${r.explanation.toFixed(1)} / 2`] },
      { cells: ['Liên kết và tổ chức ý', `${r.structure.toFixed(1)} / 1`] },
      { cells: ['Tổng', `${ev.overallScore.toFixed(1)} / 10`] },
    ], [0.75, 0.25], 1);
    if (ev.scoreNotes?.length) {
      page.write('Vì sao được điểm này', { style: 'bold' });
      page.list(ev.scoreNotes);
    }

    page.heading('Đối chiếu với đáp án chuẩn');
    page.table(['Ý trong đáp án chuẩn', 'Nội dung đã trình bày', 'Đánh giá', 'Ghi chú'], ev.comparisonTable.map((row) => ({
      cells: [row.standardPoint, row.userContent || 'Chưa đề cập', row.statusLabel || row.status, row.note || '—'],
      tone: toneOf(row.status),
    })), [0.29, 0.27, 0.18, 0.26], 2);

    page.heading('Đã hiểu tốt');
    page.list(ev.strengths, 'Chưa ghi nhận ý nổi bật.');
    page.heading('Còn thiếu');
    page.list(ev.missingPoints, 'Không còn ý chính bị thiếu.');
    page.heading('Hiểu chưa đúng');
    page.list(ev.misconceptions, 'Không phát hiện hiểu sai kiến thức.');
    page.heading('Gợi ý cải thiện');
    page.list(ev.suggestions, 'Tiếp tục luyện nói mạch lạc hơn trước Gương.');
    page.heading('Lời nói AI nhận diện được');
    ev.paragraphs.forEach((p) => page.write(p));
    if (ev.sampleAnswer) {
      page.heading('Câu trả lời mẫu tham khảo');
      page.write(ev.sampleAnswer);
    }
    page.save(fileName('bang-diem-bai-noi', ev.topicTitle, ev.attemptNumber, date, 'pdf'));
  }

  /* ---------- Bảng điểm phần trả lời ngược ---------- */
  // data: { topicTitle, percent, date, ideas: [{label, status, evidence}], messages, modelAnswer }
  async function downloadChat(data) {
    await loadLibrary();
    const labels = { correct: 'Đúng', partial: 'Đúng một phần', wrong: 'Chưa đúng' };
    const verdicts = {
      correct: 'Đúng', partial: 'Đúng một phần', incorrect: 'Chưa đúng',
      unsure: 'Chưa biết', off_topic: 'Lạc đề', unclear: 'Cần nói rõ hơn',
    };
    const count = (s) => data.ideas.filter((i) => i.status === s).length;
    const page = createPage('Bảng điểm trả lời ngược', [
      ['Chủ đề', data.topicTitle],
      ['Thời gian chấm', formatDate(data.date)],
    ]);
    page.write(`${data.percent}%`, { size: 24, style: 'bold', color: COLORS.primary, after: 0 });
    page.write('Mức khớp với đáp án chuẩn', { style: 'bold' });
    page.write(`${count('correct')} ý đúng, ${count('partial')} ý đúng một phần, ${count('wrong')} ý chưa đúng, trên tổng ${data.ideas.length} ý. Ý đúng tính 1, ý đúng một phần tính 0,5.`);

    page.heading('Kết quả từng ý');
    page.table(['Ý kiến thức', 'Câu trả lời làm căn cứ', 'Kết quả'], data.ideas.map((i) => ({
      cells: [i.label, i.evidence ? `“${i.evidence}”` : '—', labels[i.status] || 'Chưa nói tới'],
      tone: toneOf(i.status),
    })), [0.42, 0.36, 0.22], 2);

    page.heading('Nội dung hỏi đáp');
    data.messages.forEach((m) => {
      const verdict = m.role === 'ai' && verdicts[m.tag] && typeof m.accuracyPct === 'number'
        ? ` — nhận xét: ${verdicts[m.tag]} (${m.accuracyPct}%)` : '';
      page.write(`${m.role === 'user' ? 'Học viên' : 'LuMix AI'}${verdict}`, {
        size: 9, style: 'bold', color: m.role === 'user' ? COLORS.primary : COLORS.muted, after: 0,
      });
      page.write(m.text.replace(/\*([^*\n]+)\*/g, '$1'), { after: 0.5 });
      if (m.errorQuotes?.length) {
        page.write(`Chỗ cần xem lại: ${m.errorQuotes.map((q) => `“${q}”`).join('; ')}`, { size: 9.5, color: STATUS_COLORS.bad, after: 0.5 });
      }
      page.write('', { size: 3, after: 0 });
    });
    if (data.modelAnswer) {
      page.heading('Đáp án chuẩn');
      page.write(data.modelAnswer);
    }
    page.save(fileName('bang-diem-tra-loi-nguoc', data.topicTitle, 0, data.date, 'pdf'));
  }

  window.LumixReport = { downloadGrading, downloadChat, fileName };
})();
