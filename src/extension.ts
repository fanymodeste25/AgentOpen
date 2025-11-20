import * as vscode from 'vscode';
import { ChatPanel } from './chatPanel';

export function activate(context: vscode.ExtensionContext) {
  console.log('DeepSeek extension is now active');

  // Register the open chat command
  const openChatCommand = vscode.commands.registerCommand('deepseek.openChat', () => {
    ChatPanel.createOrShow(context.extensionUri);
  });

  // Register the ask question command
  const askQuestionCommand = vscode.commands.registerCommand('deepseek.askQuestion', async () => {
    const question = await vscode.window.showInputBox({
      prompt: 'Ask DeepSeek a question',
      placeHolder: 'What would you like to know?'
    });

    if (question) {
      ChatPanel.createOrShow(context.extensionUri);
      // Wait a bit for the panel to be ready
      setTimeout(() => {
        if (ChatPanel.currentPanel) {
          ChatPanel.currentPanel['_panel'].webview.postMessage({
            command: 'simulateInput',
            text: question
          });
        }
      }, 500);
    }
  });

  context.subscriptions.push(openChatCommand, askQuestionCommand);

  // Check if API key is configured
  const config = vscode.workspace.getConfiguration('deepseek');
  const apiKey = config.get<string>('apiKey');

  if (!apiKey) {
    vscode.window.showWarningMessage(
      'DeepSeek API key not configured. Please configure it in settings to use this extension.',
      'Open Settings'
    ).then(selection => {
      if (selection === 'Open Settings') {
        vscode.commands.executeCommand('workbench.action.openSettings', 'deepseek.apiKey');
      }
    });
  }
}

export function deactivate() {
  console.log('DeepSeek extension is now deactivated');
}
