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
	const tag = request()?.header('accept-language')?.split(/[-,;]/, 1)[0].trim().toLowerCase() || 'en';
	if (tag.startsWith('zh')) {
		return ['zh-tw', 'zh-hk', 'zh-mo', 'zh-hant'].includes(tag) ? 'zh-tc' : 'zh';
	}
	return tag;
}

export const t = (key: string, values?: Record<string, unknown>): string => {
	return i18next.t(key, { ...values, lng: resolveLang() });
}

export default i18next;
