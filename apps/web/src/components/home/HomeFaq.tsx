import { useState } from 'react';

export interface FaqItem {
	id: string;
	question: string;
	answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
	{
		id: 'faq-ai-accuracy',
		question: 'Apakah AI di VokasIn bisa salah?',
		answer:
			'Bisa, karena perluasan kalimat dari AI selalu berisiko meleset dari konteks kelas. Karena itu, kartu saran utama ditarik langsung dari teks Unit Kompetensi dan Kriteria Unjuk Kerja (KUK) SKKNI resmi, setiap bagian hasil AI ditandai terpisah, dan guru wajib memeriksa serta mengonfirmasi sebelum ekspor.',
	},
	{
		id: 'faq-no-auto-approve',
		question: 'Apakah guru harus menyetujui semua saran sekaligus?',
		answer:
			'Tidak. VokasIn sengaja tidak menyediakan tombol "setujui semua". Guru menarik setiap kartu elemen dan kriteria unjuk kerja satu per satu ke kanvas modul ajar agar tetap memegang kendali penuh atas materi.',
	},
	{
		id: 'faq-lab-check',
		question: 'Bagaimana sistem memeriksa kesiapan alat laboratorium?',
		answer:
			'Saat kartu praktikum disusun, Resource Feasibility Checker mencocokkan kebutuhan alat pada unit SKKNI dengan daftar inventaris dan kondisi alat laboratorium yang dikelola oleh Kaprogli di sekolah Anda.',
	},
	{
		id: 'faq-export-ownership',
		question: 'Apakah modul ajar yang sudah diekspor tetap bisa dibuka tanpa login?',
		answer:
			'Ya. Modul ajar dan jobsheet yang sudah Anda finalisasi dapat diunduh sebagai dokumen milik Anda sendiri dan dibaca ulang atau dicetak kapan saja tanpa bergantung pada akun aktif.',
	},
	{
		id: 'faq-public-tools',
		question: 'Apakah Roadmap dan Jelajah Kompetensi bisa dipakai tanpa akun?',
		answer:
			'Ya. Kedua alat tersebut terbuka untuk publik tanpa login, sehingga guru, siswa, maupun kaprogli dapat menelusuri unit SKKNI dan mencocokkan pengalaman ke standar kompetensi secara langsung.',
	},
];

export default function HomeFaq() {
	const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

	function toggle(id: string) {
		setOpenId((prev) => (prev === id ? null : id));
	}

	return (
		<div className="mx-auto mt-10 flex w-full max-w-[1095px] flex-col gap-5 sm:gap-[25px]">
			{FAQ_ITEMS.map((item) => {
				const isOpen = openId === item.id;
				const panelId = `${item.id}-panel`;
				const buttonId = `${item.id}-button`;

				return (
					<div
						key={item.id}
						className="rounded-[28px] sm:rounded-[36px] bg-white shadow-[0_0_38.6px_0_rgba(0,0,0,0.1)] transition-shadow"
					>
						<h3 className="m-0">
							<button
								id={buttonId}
								type="button"
								aria-expanded={isOpen}
								aria-controls={panelId}
								onClick={() => toggle(item.id)}
								className="flex min-h-[72px] sm:min-h-[80px] w-full items-center justify-between gap-4 rounded-[28px] sm:rounded-[36px] px-6 py-4 text-left sm:px-10 md:px-14 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
							>
								<span className="font-[var(--font-display)] text-[15px] sm:text-[16px] font-semibold leading-snug tracking-[-0.16px] text-ink">
									{item.question}
								</span>
								<img
									src="/icons/home/chevron-faq.svg"
									alt=""
									width="32"
									height="32"
									aria-hidden="true"
									className={`h-8 w-8 shrink-0 transition-transform duration-200 ${
										isOpen ? 'rotate-0' : 'rotate-180'
									}`}
								/>
							</button>
						</h3>

						<div
							id={panelId}
							role="region"
							aria-labelledby={buttonId}
							hidden={!isOpen}
							className="px-6 pb-6 pt-0 sm:px-10 md:px-14"
						>
							<p className="m-0 border-t border-border-subtle pt-4 text-[14px] sm:text-[15px] leading-6 text-ink-muted">
								{item.answer}
							</p>
						</div>
					</div>
				);
			})}
		</div>
	);
}
