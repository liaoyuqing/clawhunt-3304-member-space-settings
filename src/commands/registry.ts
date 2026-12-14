export interface CommandDefinition {
  id: string;
  title: string;
  shortcut: string;
  scope: string;
}

const commands = new Map<string, CommandDefinition>();

export function registerCommand(command: CommandDefinition): () => void {
  commands.set(command.id, command);
  return () => {
    commands.delete(command.id);
  };
}

export function getCommands(): CommandDefinition[] {
  return [...commands.values()];
}

export function resetCommands(): void {
  commands.clear();
}

export function registerBuiltinCommands(): void {
  registerCommand({ id: 'global-search', title: '打开全局搜索', shortcut: 'Ctrl + K', scope: '全局' });
  registerCommand({ id: 'command-palette', title: '打开命令面板', shortcut: 'Ctrl + Shift + P', scope: '全局' });
  registerCommand({ id: 'toggle-nav', title: '折叠左侧导航', shortcut: 'Ctrl + B', scope: '工作台' });
  registerCommand({ id: 'new-ticket', title: '新建工单', shortcut: 'Ctrl + N', scope: '工单' });
  registerCommand({ id: 'save-edit', title: '保存当前编辑', shortcut: 'Ctrl + S', scope: '编辑器' });
  registerCommand({ id: 'help', title: '打开帮助中心', shortcut: 'Shift + /', scope: '全局' });
}
