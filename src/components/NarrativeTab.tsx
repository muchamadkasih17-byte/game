import { useState } from 'react';
import {
  CHARACTER_ARCS,
  ENDING_BRANCHES,
  type StoryChapter,
} from '../data/gddData';

interface NarrativeTabProps {
  logline: string;
  onUpdateLogline: (value: string) => void;
  chapters: StoryChapter[];
  onUpdateChapterNote: (chapterId: string, note: string) => void;
}

export default function NarrativeTab({
  logline,
  onUpdateLogline,
  chapters,
  onUpdateChapterNote,
}: NarrativeTabProps) {
  const [selectedChapterId, setSelectedChapterId] = useState<string>(chapters[1]?.id ?? chapters[0]?.id ?? '');
  const [editingLogline, setEditingLogline] = useState(false);

  const activeChapter = chapters.find((c) => c.id === selectedChapterId) ?? chapters[0];

  return (
    <div className="space-y-12">
      {/* Header & Editable Logline */}
      <section className="space-y-5 pb-8 border-b border-[#DDD5C7]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs text-[#787066]">01. Rancangan Naratif & Struktur Dunia</p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F1D1A] mt-1">
              Cerita, Karakter & Percabangan Akhir
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setEditingLogline((v) => !v)}
            className="text-xs font-medium text-[#146B53] hover:text-[#0E4D3C] underline underline-offset-4 cursor-pointer self-start sm:self-auto whitespace-nowrap"
          >
            {editingLogline ? 'Selesai Sunting' : 'Sunting Logline'}
          </button>
        </div>

        {editingLogline ? (
          <textarea
            value={logline}
            onChange={(e) => onUpdateLogline(e.target.value)}
            rows={3}
            aria-label="Sunting logline utama"
            className="w-full max-w-3xl p-4 text-base leading-relaxed bg-[#FBF9F5] border border-[#146B53] rounded-lg text-[#1F1D1A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#146B53]/30"
          />
        ) : (
          <p className="archival-dropcap text-lg leading-relaxed text-[#2F2B26] max-w-[68ch]">
            {logline}
          </p>
        )}
      </section>

      {/* Character Arcs */}
      <section className="space-y-6">
        <h2 className="font-display text-2xl font-semibold text-[#1F1D1A]">
          Busur Karakter Utama
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {CHARACTER_ARCS.map((arc) => (
            <article
              key={arc.name}
              className="p-6 bg-[#FBF9F5] border border-[#DDD5C7] rounded-xl flex flex-col gap-5"
            >
              <div className="space-y-1 border-b border-[#E5DEC9] pb-4">
                <p className="text-xs text-[#787066]">{arc.role}</p>
                <h3 className="font-display text-2xl font-semibold text-[#1F1D1A]">
                  {arc.name}
                </h3>
                <p className="text-xs text-[#8A6528] font-medium">{arc.archetype}</p>
              </div>

              <dl className="space-y-3 text-sm leading-relaxed">
                <div>
                  <dt className="text-xs font-semibold text-[#5C564E]">Motivasi Inti</dt>
                  <dd className="text-[#2F2B26] mt-0.5">{arc.motivation}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-[#5C564E]">Kelemahan Dramatis</dt>
                  <dd className="text-[#2F2B26] mt-0.5">{arc.flaw}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-[#5C564E]">Perlengkapan / Ciri Visual</dt>
                  <dd className="text-[#5C564E] mt-0.5">{arc.signatureItems.join(' · ')}</dd>
                </div>
              </dl>

              <div className="pt-4 border-t border-[#E5DEC9] space-y-3">
                <p className="text-xs font-semibold text-[#5C564E]">Tahapan Perkembangan</p>
                {arc.arcStages.map((st, idx) => (
                  <div key={st.stage} className="grid grid-cols-[24px_1fr] gap-2 text-sm">
                    <span className="font-mono text-xs text-[#8A6528] pt-0.5">0{idx + 1}</span>
                    <div>
                      <p className="font-medium text-[#1F1D1A]">{st.stage}</p>
                      <p className="text-xs leading-relaxed text-[#5C564E] mt-0.5">{st.summary}</p>
                    </div>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Chapter Timeline + Asymmetric Reading Canvas */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#1F1D1A]">
              Alur Babak, Dialog & Prasasti
            </h2>
            <p className="text-sm text-[#5C564E] mt-1">
              Pilih babak untuk meninjau sinopsis, contoh dialog, fragmen lore, dan catatan produksi.
            </p>
          </div>
        </div>

        {/* Chapter Switcher */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#EDE8DE] rounded-lg w-fit">
          {chapters.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => setSelectedChapterId(ch.id)}
              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeChapter?.id === ch.id
                  ? 'bg-[#FBF9F5] text-[#1F1D1A] shadow-xs'
                  : 'text-[#5C564E] hover:text-[#1F1D1A]'
              }`}
            >
              {ch.actTitle}
            </button>
          ))}
        </div>

        {activeChapter && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Main reading column */}
            <div className="lg:col-span-8 space-y-6 p-6 sm:p-8 bg-[#FBF9F5] border border-[#DDD5C7] rounded-xl">
              <div className="border-b border-[#E5DEC9] pb-4">
                <p className="text-xs text-[#787066]">
                  {activeChapter.biomeLabel} · Estimasi {activeChapter.targetDuration}
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#1F1D1A] mt-1">
                  {activeChapter.subtitle}
                </h3>
              </div>

              <div className="space-y-4 max-w-[68ch]">
                <div>
                  <h4 className="text-xs font-semibold text-[#5C564E]">Sinopsis Babak</h4>
                  <p className="text-base leading-relaxed text-[#2F2B26] mt-1.5">
                    {activeChapter.synopsis}
                  </p>
                </div>

                <div>
                  <h4 className="text-xs font-semibold text-[#5C564E]">Konflik Utama</h4>
                  <p className="text-sm leading-relaxed text-[#433F39] mt-1.5">
                    {activeChapter.keyConflict}
                  </p>
                </div>

                <div>
                  <h4 className="text-xs font-semibold text-[#5C564E]">Penceritaan Lingkungan</h4>
                  <p className="text-sm leading-relaxed text-[#433F39] mt-1.5">
                    {activeChapter.environmentalStorytelling}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E5DEC9] space-y-4">
                <h4 className="text-xs font-semibold text-[#5C564E]">Cuplikan Dialog Kunci</h4>
                <div className="space-y-4">
                  {activeChapter.sampleDialogue.map((dl, i) => (
                    <div key={`${activeChapter.id}-dl-${i}`} className="space-y-1">
                      <p className="text-xs text-[#8A6528] font-medium">
                        {dl.speaker} · <span className="text-[#787066] font-normal">{dl.tone}</span>
                      </p>
                      <p className="font-display italic text-lg text-[#1F1D1A] leading-snug">
                        “{dl.line}”
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Margin Notes Rail */}
            <aside className="lg:col-span-4 space-y-6">
              <div className="p-5 bg-[#EDE8DE]/70 border border-[#DDD5C7] rounded-xl space-y-2">
                <p className="text-xs font-semibold text-[#146B53]">
                  {activeChapter.loreFragment.title}
                </p>
                <p className="font-display italic text-base leading-relaxed text-[#2F2B26]">
                  “{activeChapter.loreFragment.inscription}”
                </p>
              </div>

              <div className="p-5 bg-[#FBF9F5] border border-[#DDD5C7] rounded-xl space-y-3">
                <label
                  htmlFor={`note-${activeChapter.id}`}
                  className="block text-xs font-semibold text-[#5C564E]"
                >
                  Catatan Penulis & Sutradara (Tersimpan Otomatis)
                </label>
                <textarea
                  id={`note-${activeChapter.id}`}
                  value={activeChapter.notes}
                  onChange={(e) => onUpdateChapterNote(activeChapter.id, e.target.value)}
                  rows={5}
                  className="w-full p-3 text-sm leading-relaxed bg-[#F7F4EE] border border-[#DDD5C7] rounded-lg text-[#1F1D1A] focus:outline-none focus:border-[#146B53]"
                />
              </div>
            </aside>
          </div>
        )}
      </section>

      {/* Ending Branches */}
      <section className="space-y-6 pt-2">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#1F1D1A]">
            Tiga Percabangan Akhir
          </h2>
          <p className="text-sm text-[#5C564E] mt-1">
            Setiap akhir merespons cara pemain memperlakukan Artefak Kuno dan Kompas Pusaka pada momen terakhir.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {ENDING_BRANCHES.map((end) => (
            <article
              key={end.id}
              className="p-6 bg-[#FBF9F5] border border-[#DDD5C7] rounded-xl flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <h3 className="font-display text-xl font-semibold text-[#1F1D1A]">
                  {end.title}
                </h3>
                <p className="text-xs leading-relaxed text-[#8A6528]">
                  Syarat: {end.requirement}
                </p>
                <p className="text-sm leading-relaxed text-[#433F39]">
                  {end.outcome}
                </p>
              </div>
              <div className="pt-4 border-t border-[#E5DEC9] text-xs text-[#5C564E]">
                Hadiah Buka Kunci: {end.rewardUnlock}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
