import { useEffect, useRef, useState } from 'react';

interface RoutePreviewInfo {
	title: string;
	targetRoute: string;
	description: string;
}

const ROUTE_DETAILS: Record<string, RoutePreviewInfo> = {
	'/login': {
		title: 'Mulai Uji Coba VokasIn',
		targetRoute: '/login',
		description:
			'Halaman portal masuk dan mode demo cepat (Demo Guru & Demo Kaprogli) sedang dalam tahap implementasi.',
	},
	'/roadmap': {
		title: 'Roadmap Kompetensi',
		targetRoute: '/roadmap',
		description:
			'Halaman direktori program keahlian dan pemetaan unit SKKNI Fase E hingga Fase F sedang disiapkan.',
	},
	'/jelajah-kompetensi': {
		title: 'Jelajah Kompetensi SKKNI',
		targetRoute: '/jelajah-kompetensi',
		description:
			'Halaman katalog SKKNI dan pencocokan semantik portofolio sedang disiapkan.',
	},
	'/guru': {
		title: 'Alur Guru Produktif',
		targetRoute: '/guru',
		description:
			'Ruang kerja guru untuk jadwal praktikum, alokasi JP, dan penyusunan modul ajar sedang disiapkan.',
	},
	'/kaprogli': {
		title: 'Dashboard Kaprogli',
		targetRoute: '/kaprogli',
		description:
			'Dashboard audit kurikulum, Skill Delta, dan inventaris laboratorium Kaprogli sedang disiapkan.',
	},
};

export default function HomePreviewModal() {
	const [activeInfo, setActiveInfo] = useState<RoutePreviewInfo | null>(null);
	const lastTriggerRef = useRef<HTMLElement | null>(null);
	const closeButtonRef = useRef<HTMLButtonElement | null>(null);

	useEffect(() => {
		function handleTriggerClick(event: Event) {
			const target = (event.target as HTMLElement | null)?.closest<HTMLElement>(
				'[data-preview-route]'
			);
			if (!target) return;

			event.preventDefault();
			const route = target.getAttribute('data-preview-route') ?? '';
			const info = ROUTE_DETAILS[route];
			if (!info) return;

			lastTriggerRef.current = target;
			setActiveInfo(info);
		}

		document.addEventListener('click', handleTriggerClick);
		return () => document.removeEventListener('click', handleTriggerClick);
	}, []);

	useEffect(() => {
		if (!activeInfo) return;
		closeButtonRef.current?.focus();

		function handleKeyDown(event: KeyboardEvent) {
			if (event.key === 'Escape') {
				setActiveInfo(null);
				lastTriggerRef.current?.focus();
			}
		}

		document.addEventListener('keydown', handleKeyDown);
		return () => document.removeEventListener('keydown', handleKeyDown);
	}, [activeInfo]);

	function closeDialog() {
		setActiveInfo(null);
		lastTriggerRef.current?.focus();
	}

	if (!activeInfo) return null;

	return (
		<div
			className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 px-4 py-6"
			role="presentation"
			onClick={(event) => {
				if (event.target === event.currentTarget) closeDialog();
			}}
		>
			<div
				role="dialog"
				aria-modal="true"
				aria-labelledby="preview-dialog-title"
				className="w-full max-w-md rounded-[20px] border border-border-subtle bg-white p-6 shadow-2xl"
			>
				<div className="flex items-start justify-between gap-4">
					<div>
						<span className="inline-block rounded-md bg-brand-50 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-brand-600">
							Segera hadir
						</span>
						<h3
							id="preview-dialog-title"
							className="mt-2 font-[var(--font-display)] text-lg font-semibold text-ink"
						>
							{activeInfo.title}
						</h3>
					</div>
					<button
						ref={closeButtonRef}
						type="button"
						onClick={closeDialog}
						aria-label="Tutup pemberitahuan"
						className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border-soft text-ink-muted hover:bg-slate-50 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
					>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							width="18"
							height="18"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth={2}
							strokeLinecap="round"
							strokeLinejoin="round"
							aria-hidden="true"
						>
							<path d="M18 6 6 18" />
							<path d="m6 6 12 12" />
						</svg>
					</button>
				</div>

				<p className="mt-3 text-sm leading-6 text-ink-muted">{activeInfo.description}</p>
				<p className="mt-2 font-mono text-xs text-ink-subtle">
					Target rute: <code>{activeInfo.targetRoute}</code>
				</p>

				<div className="mt-6 flex flex-wrap justify-end gap-3">
					<a
						href="#cara-kerja"
						onClick={closeDialog}
						className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-border-soft px-5 text-sm font-bold text-ink-body no-underline hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
					>
						Lihat Cara Kerja
					</a>
					<button
						type="button"
						onClick={closeDialog}
						className="btn-vokasin-primary inline-flex min-h-[44px] items-center justify-center rounded-full px-6 text-sm font-extrabold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
					>
						Mengerti
					</button>
				</div>
			</div>
		</div>
	);
}
