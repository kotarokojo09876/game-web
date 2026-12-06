import { useState } from 'react';
import type { QuestionPayload } from '@edu-racing/shared';

interface QuestionRendererProps {
  question: QuestionPayload;
  disabled?: boolean;
  onSubmit: (answer: unknown) => void;
}

export function QuestionRenderer({ question, disabled = false, onSubmit }: QuestionRendererProps) {
  const [selectedSingle, setSelectedSingle] = useState<string>('');
  const [selectedMulti, setSelectedMulti] = useState<string[]>([]);
  const [textAnswer, setTextAnswer] = useState('');
  const [matchingState, setMatchingState] = useState<Record<string, string>>({});
  const [arrangedTokens, setArrangedTokens] = useState<string[]>([]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (disabled) return;

    switch (question.questionType) {
      case 'multiple_response':
        onSubmit(selectedMulti);
        break;
      case 'fill_in_blank':
      case 'short_answer':
      case 'numerical':
      case 'essay':
        onSubmit(textAnswer);
        break;
      case 'matching':
      case 'drag_and_drop':
        onSubmit(matchingState);
        break;
      case 'sentence_arrangement':
        onSubmit(arrangedTokens);
        break;
      default:
        onSubmit(selectedSingle);
        break;
    }
  };

  const remainingTokens = (question.arrangementTokens ?? []).filter(
    (tok, idx) => {
      const totalCount = (question.arrangementTokens ?? []).slice(0, idx + 1).filter((t) => t === tok).length;
      const usedCount = arrangedTokens.filter((t) => t === tok).length;
      return totalCount > usedCount;
    }
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Stimulus / Media Block */}
      {question.stimulusText && (
        <div className="rounded-xl border border-cyan-500/30 bg-slate-950/70 p-3.5 text-xs sm:text-sm text-slate-200 leading-relaxed whitespace-pre-line">
          {question.stimulusText}
        </div>
      )}

      {question.mathFormula && (
        <div className="rounded-xl border border-purple-500/30 bg-slate-950 p-3 font-mono text-sm text-purple-200">
          {question.mathFormula}
        </div>
      )}

      {question.mediaUrl && question.mediaType === 'image' && (
        <img
          src={question.mediaUrl}
          alt="Question stimulus"
          className="max-h-52 rounded-xl border border-slate-700 object-contain mx-auto"
        />
      )}

      {question.mediaUrl && question.mediaType === 'audio' && (
        <audio controls src={question.mediaUrl} className="w-full" />
      )}

      {question.mediaUrl && question.mediaType === 'video' && (
        <video controls src={question.mediaUrl} className="w-full max-h-56 rounded-xl" />
      )}

      {question.tableData && (
        <div className="overflow-x-auto rounded-xl border border-slate-700">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-800 text-cyan-300">
              <tr>
                {question.tableData.headers.map((h, i) => (
                  <th key={i} className="px-3 py-2">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {question.tableData.rows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-3 py-2 text-slate-200">{String(cell)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Question Prompt & Metadata */}
      <div className="space-y-1">
        <div className="flex flex-wrap gap-2 text-[10px] font-mono uppercase">
          <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-300">{question.subtopic}</span>
          <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300">
            {question.cognitiveLevel} • {question.cognitiveTier}
          </span>
          <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">{question.weight} pt</span>
        </div>
        <h3 className="text-base sm:text-lg font-bold text-white leading-snug">{question.prompt}</h3>
      </div>

      {/* Specialized Input Controls by Question Type */}
      {question.questionType === 'multiple_response' && (
        <div className="space-y-2">
          <p className="text-xs text-cyan-300">Pilih lebih dari satu jawaban yang benar:</p>
          {question.options.map((opt) => {
            const checked = selectedMulti.includes(opt.id);
            return (
              <label
                key={opt.id}
                className={`flex items-center gap-3 rounded-xl border p-3 cursor-pointer text-sm ${
                  checked ? 'border-cyan-400 bg-cyan-950/40' : 'border-slate-700 bg-slate-900/70'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={disabled}
                  onChange={(e) =>
                    setSelectedMulti((prev) =>
                      e.target.checked ? [...prev, opt.id] : prev.filter((id) => id !== opt.id)
                    )
                  }
                />
                <span className="font-bold text-amber-400">{opt.label}.</span>
                <span className="text-slate-100">{opt.text}</span>
              </label>
            );
          })}
        </div>
      )}

      {(question.questionType === 'fill_in_blank' ||
        question.questionType === 'short_answer' ||
        question.questionType === 'numerical') && (
        <input
          type={question.questionType === 'numerical' ? 'number' : 'text'}
          step="any"
          disabled={disabled}
          value={textAnswer}
          onChange={(e) => setTextAnswer(e.target.value)}
          placeholder={
            question.questionType === 'numerical'
              ? 'Masukkan nilai angka...'
              : 'Ketik jawaban Anda di sini...'
          }
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white focus:border-cyan-400 outline-none"
        />
      )}

      {question.questionType === 'essay' && (
        <textarea
          rows={4}
          disabled={disabled}
          value={textAnswer}
          onChange={(e) => setTextAnswer(e.target.value)}
          placeholder="Tulis jawaban esai Anda (akan dinilai guru secara manual)..."
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white focus:border-cyan-400 outline-none"
        />
      )}

      {(question.questionType === 'matching' || question.questionType === 'drag_and_drop') && (
        <div className="space-y-2">
          <p className="text-xs text-cyan-300">Pasangkan setiap pernyataan di kiri dengan pilihan yang tepat:</p>
          {(question.matchingPairs ?? []).map((pair) => (
            <div key={pair.id} className="grid sm:grid-cols-2 gap-2 items-center rounded-xl border border-slate-800 bg-slate-900/70 p-3">
              <span className="text-sm font-semibold text-white">{pair.left}</span>
              <select
                disabled={disabled}
                value={matchingState[pair.id] ?? ''}
                onChange={(e) =>
                  setMatchingState((prev) => ({ ...prev, [pair.id]: e.target.value }))
                }
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
              >
                <option value="">-- Pilih pasangan --</option>
                {(question.matchingRightChoices ?? []).map((choice, idx) => (
                  <option key={idx} value={choice}>
                    {choice}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      )}

      {question.questionType === 'sentence_arrangement' && (
        <div className="space-y-3">
          <div className="min-h-12 rounded-xl border border-cyan-500/40 bg-slate-950 p-3 flex flex-wrap gap-2">
            {arrangedTokens.length === 0 && (
              <span className="text-xs text-slate-500">Klik kata di bawah secara berurutan...</span>
            )}
            {arrangedTokens.map((tok, i) => (
              <button
                key={`${tok}-${i}`}
                type="button"
                disabled={disabled}
                onClick={() => setArrangedTokens((prev) => prev.filter((_, idx) => idx !== i))}
                className="px-2.5 py-1 rounded-lg bg-cyan-600 text-white text-xs font-bold cursor-pointer"
              >
                {tok} ×
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {remainingTokens.map((tok, i) => (
              <button
                key={`${tok}-pool-${i}`}
                type="button"
                disabled={disabled}
                onClick={() => setArrangedTokens((prev) => [...prev, tok])}
                className="px-2.5 py-1 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-100 cursor-pointer"
              >
                + {tok}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Default Option-Based Types (MCQ, True/False, Reading Comp, Picture/Audio/Video Quiz, Math Eq, Table/Graph) */}
      {![
        'multiple_response',
        'fill_in_blank',
        'short_answer',
        'numerical',
        'essay',
        'matching',
        'drag_and_drop',
        'sentence_arrangement'
      ].includes(question.questionType) && (
        <div className="grid gap-2">
          {question.options.map((opt) => {
            const active = selectedSingle === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={disabled}
                onClick={() => setSelectedSingle(opt.id)}
                className={`text-left rounded-xl border px-4 py-3 text-sm transition flex items-start gap-3 cursor-pointer ${
                  active
                    ? 'border-cyan-400 bg-cyan-950/60 text-white shadow'
                    : 'border-slate-700 bg-slate-900/70 text-slate-200 hover:border-slate-500'
                }`}
              >
                <span className="font-black text-amber-400 shrink-0">{opt.label}.</span>
                <span>{opt.text}</span>
              </button>
            );
          })}
        </div>
      )}

      <button
        type="submit"
        disabled={disabled}
        className="w-full py-3 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#06B6D4] hover:brightness-110 disabled:opacity-50 font-black text-sm text-white cursor-pointer"
      >
        Kirim Jawaban
      </button>
    </form>
  );
}
