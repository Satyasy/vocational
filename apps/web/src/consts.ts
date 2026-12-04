export const SITE_TITLE = 'VokasIn — Asisten Kurikulum & Modul Ajar SMK Berbasis SKKNI';
export const SITE_DESCRIPTION =
	'Instrumen cerdas bagi guru produktif SMK dan kaprogli untuk menerjemahkan dokumen SKKNI resmi menjadi perangkat ajar terstandar, dengan kendali penuh di tangan guru.';

export interface NavItem {
	label: string;
	href: string;
}

export const PUBLIC_NAV_ITEMS: NavItem[] = [
	{ label: 'Cara Kerja', href: '/#cara-kerja' },
	{ label: 'Regulasi', href: '/#regulasi' },
	{ label: 'FAQ', href: '/#faq' },
	{ label: 'Roadmap Kompetensi', href: '/roadmap' },
	{ label: 'Jelajah Kompetensi', href: '/jelajah-kompetensi' },
	{ label: 'Mitra Industri', href: '/mitra-industri' },
];

export const GURU_NAV_ITEMS: NavItem[] = [
	{ label: 'Ruang Guru', href: '/guru' },
	{ label: 'Roadmap', href: '/roadmap' },
	{ label: 'Jelajah', href: '/jelajah-kompetensi' },
	{ label: 'Mitra Industri', href: '/mitra-industri' },
];
