<template>
  <el-config-provider :locale="settingStore.lang === 'zh' ? zhCn : settingStore.lang === 'zh-tc' ? zhTw : undefined">
    <router-view />
    <lang-toggle />
  </el-config-provider>
</template>
<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { watch } from "vue";
import LangToggle from '@/components/lang-toggle/index.vue'
import {useSettingStore} from "@/store/setting";
const settingStore = useSettingStore()
import zhCn from 'element-plus/es/locale/lang/zh-cn';
import zhTw from 'element-plus/es/locale/lang/zh-tw';
import('@/icons/index')
const { locale } = useI18n()
locale.value = settingStore.lang
watch(() => settingStore.lang, () => locale.value = settingStore.lang)
</script>
