import { useCallback, useSyncExternalStore } from 'react';

export type Language = 'zh-CN' | 'en-US';

const ZH: Record<string, string> = {
  'app.name': '会员空间平台',
  'app.workbench': '招商工作台',
  'settings.title': '设置',
  'settings.subtitle': '管理个人资料、界面偏好、通知渠道、快捷键与账号安全。',
  'settings.group.account': '账号',
  'settings.group.workspace': '工作台',
  'settings.builtin': '内置分区',
  'settings.business': '业务模块',
  'settings.profile': '个人资料',
  'settings.preferences': '偏好',
  'settings.notifications': '通知偏好',
  'settings.shortcuts': '快捷键',
  'settings.security': '安全',
  'action.save': '保存修改',
  'action.saving': '保存中…',
  'action.reset': '重置',
  'action.changeAvatar': '更换头像',
  'action.update': '更新密码',
  'profile.avatarHint': '头像上传为占位实现：接入对象存储与 S2-IAM 后替换。',
  'profile.basic': '基本信息',
  'profile.displayName': '显示名',
  'profile.jobTitle': '职务',
  'profile.phone': '手机号',
  'profile.email': '邮箱',
  'profile.readonlyNote': '由身份与权限模块（S2-IAM）维护，此处只读并以脱敏形式展示。',
  'profile.saved': '个人资料已保存。',
  'profile.saveFailed': '个人资料保存失败，请稍后重试。',
  'profile.displayNameRequired': '显示名不能为空。',
  'prefs.language': '界面语言',
  'prefs.theme': '主题模式',
  'prefs.workspace': '默认空间',
  'prefs.timeFormat': '时间显示',
  'prefs.tableDensity': '表格默认密度',
  'prefs.language.zh': '简体中文',
  'prefs.language.en': 'English',
  'prefs.theme.light': '浅色',
  'prefs.theme.dark': '深色',
  'prefs.theme.system': '跟随系统',
  'prefs.time12': '12 小时制',
  'prefs.time24': '24 小时制',
  'prefs.density.compact': '紧凑',
  'prefs.density.default': '默认',
  'prefs.density.loose': '宽松',
  'prefs.saved': '偏好已保存。',
  'prefs.saveFailed': '保存失败，已回滚到修改前的值。',
  'prefs.loadFailed': '偏好加载失败，请刷新页面重试。',
  'prefs.loading': '正在读取偏好…',
  'prefs.resetDone': '已恢复为上次保存的偏好。',
  'prefs.hint': '保存后立即生效；保存失败时界面回滚到修改前的值并提示。',
  'notif.title': '通知矩阵',
  'notif.hint': '按分类选择接收渠道；系统规定必须接收的项保持打开且不可关闭。',
  'notif.category': '通知分类',
  'notif.inApp': '站内',
  'notif.email': '邮件',
  'notif.sms': '短信',
  'notif.locked': '系统必收',
  'notif.cat.opportunity': '商机流转',
  'notif.cat.member': '会员动态',
  'notif.cat.system': '系统公告',
  'notif.cat.digest': '周报摘要',
  'notif.saved': '通知偏好已保存。',
  'notif.saveFailed': '保存失败，已回滚到修改前的值。',
  'notif.loading': '正在读取通知偏好…',
  'shortcuts.title': '命令快捷键',
  'shortcuts.hint': '快捷键来自命令注册表，本页只读；业务模块新增命令后自动出现在此表。',
  'shortcuts.search': '搜索命令',
  'shortcuts.command': '命令',
  'shortcuts.keys': '快捷键',
  'shortcuts.scope': '作用范围',
  'shortcuts.empty': '没有匹配的命令。',
  'shortcuts.total': '共 {n} 条命令',
  'security.password': '修改密码',
  'security.passwordHint': '更新后其他设备上的会话会被保留，可按需在下方退出。',
  'security.old': '当前密码',
  'security.new': '新密码',
  'security.confirm': '确认新密码',
  'security.ruleTitle': '密码规则',
  'security.rule': '至少 10 位，且同时包含字母和数字。',
  'security.reason.length': '新密码至少 10 位（当前 {n} 位）',
  'security.reason.letter': '新密码需包含字母',
  'security.reason.digit': '新密码需包含数字',
  'security.reason.confirm': '两次输入的新密码不一致',
  'security.reason.old': '请先输入当前密码',
  'security.reason.same': '新密码不能与当前密码相同',
  'security.changed': '密码已更新。',
  'security.changeFailed': '密码更新失败，请检查当前密码后重试。',
  'security.devices': '登录设备',
  'security.devicesHint': '当前登录设备列表；退出其他设备后，其他会话立即失效。',
  'security.current': '当前设备',
  'security.logoutOthers': '退出其他设备',
  'security.loggedOut': '已退出 {n} 台其他设备。',
  'security.logoutFailed': '退出其他设备失败，请稍后重试。',
  'security.noOthers': '当前没有其他登录设备。',
  'guard.title': '有未保存的修改',
  'guard.body': '离开当前分区将丢失未保存的修改，确定离开吗？',
  'guard.leave': '离开',
  'guard.stay': '留在此页',
  'section.missing': '分区不存在或无权访问',
  'section.missingHint': '该分区可能已被业务模块下线，或当前账号缺少查看权限。',
  'section.back': '返回个人资料',
};

const EN: Record<string, string> = {
  'app.name': 'Member Space',
  'app.workbench': 'Workbench',
  'settings.title': 'Settings',
  'settings.subtitle': 'Manage your profile, UI preferences, notification channels, shortcuts and account security.',
  'settings.group.account': 'Account',
  'settings.group.workspace': 'Workspace',
  'settings.builtin': 'Built-in sections',
  'settings.business': 'Business modules',
  'settings.profile': 'Profile',
  'settings.preferences': 'Preferences',
  'settings.notifications': 'Notifications',
  'settings.shortcuts': 'Shortcuts',
  'settings.security': 'Security',
  'action.save': 'Save changes',
  'action.saving': 'Saving…',
  'action.reset': 'Reset',
  'action.changeAvatar': 'Change avatar',
  'action.update': 'Update password',
  'profile.displayName': 'Display name',
  'profile.jobTitle': 'Job title',
  'profile.phone': 'Phone',
  'profile.email': 'Email',
  'profile.readonlyNote': 'Maintained by S2-IAM; read-only and masked here.',
  'profile.saved': 'Profile saved.',
  'prefs.language': 'Language',
  'prefs.theme': 'Theme',
  'prefs.workspace': 'Default workspace',
  'prefs.timeFormat': 'Time format',
  'prefs.tableDensity': 'Table density',
  'prefs.saved': 'Preferences saved.',
  'prefs.saveFailed': 'Save failed, rolled back to the previous values.',
  'prefs.resetDone': 'Restored the last saved preferences.',
  'prefs.language.zh': '简体中文',
  'prefs.language.en': 'English',
  'prefs.theme.light': 'Light',
  'prefs.theme.dark': 'Dark',
  'prefs.theme.system': 'System',
  'prefs.time12': '12-hour',
  'prefs.time24': '24-hour',
  'prefs.density.compact': 'Compact',
  'prefs.density.default': 'Default',
  'prefs.density.loose': 'Loose',
  'notif.inApp': 'In-app',
  'notif.email': 'Email',
  'notif.sms': 'SMS',
  'notif.locked': 'Required',
  'notif.cat.opportunity': 'Opportunities',
  'notif.cat.member': 'Member updates',
  'notif.cat.system': 'System notices',
  'notif.cat.digest': 'Weekly digest',
  'shortcuts.search': 'Search commands',
  'shortcuts.command': 'Command',
  'shortcuts.keys': 'Shortcut',
  'shortcuts.scope': 'Scope',
  'shortcuts.empty': 'No matching command.',
  'security.old': 'Current password',
  'security.new': 'New password',
  'security.confirm': 'Confirm new password',
  'security.rule': 'At least 10 characters, with both letters and digits.',
  'security.reason.length': 'New password must be at least 10 characters (currently {n})',
  'security.reason.letter': 'New password must contain a letter',
  'security.reason.digit': 'New password must contain a digit',
  'security.reason.confirm': 'The two new passwords do not match',
  'security.reason.old': 'Enter your current password first',
  'security.devices': 'Signed-in devices',
  'security.current': 'This device',
  'security.logoutOthers': 'Sign out other devices',
  'guard.title': 'Unsaved changes',
  'guard.body': 'Leaving this section will discard unsaved changes. Leave anyway?',
  'guard.leave': 'Leave',
  'guard.stay': 'Stay here',
};

let currentLanguage: Language = 'zh-CN';
const listeners = new Set<() => void>();

export function getLanguage(): Language {
  return currentLanguage;
}

export function setLanguage(language: Language): void {
  if (language === currentLanguage) return;
  currentLanguage = language;
  if (typeof document !== 'undefined') document.documentElement.lang = language;
  listeners.forEach((listener) => listener());
}

export function translate(language: Language, key: string, params?: Record<string, string | number>): string {
  const dictionary = language === 'en-US' ? EN : ZH;
  const template = dictionary[key] ?? ZH[key] ?? key;
  if (!params) return template;
  return Object.keys(params).reduce(
    (text, name) => text.replace(new RegExp('\\{' + name + '\\}', 'g'), String(params[name])),
    template,
  );
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useLanguage(): Language {
  return useSyncExternalStore(subscribe, getLanguage, getLanguage);
}

export function useTranslate(): (key: string, params?: Record<string, string | number>) => string {
  const language = useLanguage();
  return useCallback((key: string, params?: Record<string, string | number>) => translate(language, key, params), [language]);
}
