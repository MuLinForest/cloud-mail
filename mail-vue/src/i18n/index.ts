import { createI18n } from 'vue-i18n';
import en from './en'
import zh from './zh'
import zhTc from './zh-tc'
const i18n = createI18n({
    legacy: false,
    fallbackLocale: 'zh',
    messages: {
        zh,
        'zh-tc': zhTc,
        en
    },
});

export default i18n;