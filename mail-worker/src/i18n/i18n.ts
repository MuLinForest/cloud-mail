import i18next from 'i18next';
import zh from './zh.js'
import zhTc from './zh-tc.js'
import en from './en.js'
import { request } from '../hono/storage';

const resources = {
	en: {
		translation: en
	},
	zh: {
		translation: zh,
	},
	'zh-tc': {
		translation: zhTc,
	},
};

i18next.init({
	fallbackLng: 'en',
	resources,
});

function resolveLang(): string {
	const tag = request()?.header('accept-language')?.split(',')[0]?.split(';')[0]?.trim().toLowerCase() || 'en';
	if (tag.startsWith('zh')) {
		return tag === 'zh-tw' || tag === 'zh-hk' || tag === 'zh-mo' || tag.startsWith('zh-hant') ? 'zh-tc' : 'zh';
	}
	return tag.split('-')[0];
}

export const t = (key: string, values?: Record<string, unknown>): string => {
	return i18next.t(key, { ...values, lng: resolveLang() });
}

export default i18next;
