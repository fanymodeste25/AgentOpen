import * as vscode from 'vscode';
import { DeepSeekClient, DeepSeekMessage } from './deepseekClient';

export class ChatPanel {
  public static currentPanel: ChatPanel | undefined;
  private readonly _panel: vscode.WebviewPanel;
  private readonly _extensionUri: vscode.Uri;
  private _disposables: vscode.Disposable[] = [];
  private _conversationHistory: DeepSeekMessage[] = [];

  public static createOrShow(extensionUri: vscode.Uri) {
    const column = vscode.window.activeTextEditor
      ? vscode.window.activeTextEditor.viewColumn
      : undefined;

    if (ChatPanel.currentPanel) {
      ChatPanel.currentPanel._panel.reveal(column);
      return;
    }

    const panel = vscode.window.createWebviewPanel(
      'deepseekChat',
      'DeepSeek Chat',
      column || vscode.ViewColumn.One,
      {
        enableScripts: true,
        retainContextWhenHidden: true,
        localResourceRoots: [extensionUri]
      }
    );

    ChatPanel.currentPanel = new ChatPanel(panel, extensionUri);
  }

  private constructor(panel: vscode.WebviewPanel, extensionUri: vscode.Uri) {
    this._panel = panel;
    this._extensionUri = extensionUri;

    this._update();

    this._panel.onDidDispose(() => this.dispose(), null, this._disposables);

    this._panel.webview.onDidReceiveMessage(
      async (message) => {
        switch (message.command) {
          case 'sendMessage':
            await this._handleSendMessage(message.text);
            break;
          case 'clearChat':
            this._conversationHistory = [];
            this._panel.webview.postMessage({ command: 'clearChat' });
            break;
        }
      },
      null,
      this._disposables
    );
  }

  private async _handleSendMessage(userMessage: string) {
    const config = vscode.workspace.getConfiguration('deepseek');
    const apiKey = config.get<string>('apiKey');
    const apiEndpoint = config.get<string>('apiEndpoint') || 'https://api.deepseek.com/v1';
    const model = config.get<string>('model') || 'deepseek-chat';
    const maxTokens = config.get<number>('maxTokens') || 2048;
    const temperature = config.get<number>('temperature') || 1.0;

    if (!apiKey) {
      vscode.window.showErrorMessage(
        'DeepSeek API key not configured. Please set it in settings.'
      );
      return;
    }

    this._conversationHistory.push({
      role: 'user',
      content: userMessage
    });

    this._panel.webview.postMessage({
      command: 'addMessage',
      role: 'user',
      content: userMessage
    });

    this._panel.webview.postMessage({
      command: 'showTyping'
    });

    try {
      const client = new DeepSeekClient({
        apiKey,
        apiEndpoint,
        model,
        maxTokens,
        temperature
      });

      const response = await client.chat(this._conversationHistory);

      this._conversationHistory.push({
        role: 'assistant',
        content: response
      });

      this._panel.webview.postMessage({
        command: 'hideTyping'
      });

      this._panel.webview.postMessage({
        command: 'addMessage',
        role: 'assistant',
        content: response
      });
    } catch (error: any) {
      this._panel.webview.postMessage({
        command: 'hideTyping'
      });

      this._panel.webview.postMessage({
        command: 'addMessage',
        role: 'error',
        content: `Error: ${error.message}`
      });

      vscode.window.showErrorMessage(`DeepSeek Error: ${error.message}`);
    }
  }

  private _update() {
    this._panel.webview.html = this._getHtmlForWebview();
  }

  private _getHtmlForWebview() {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>DeepSeek Chat</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      font-family: var(--vscode-font-family);
      color: var(--vscode-foreground);
      background-color: var(--vscode-editor-background);
      height: 100vh;
      display: flex;
      flex-direction: column;
    }
    #header {
      padding: 15px 20px;
      background-color: var(--vscode-editorGroupHeader-tabsBackground);
      border-bottom: 1px solid var(--vscode-panel-border);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    #header h1 {
      font-size: 16px;
      font-weight: 600;
    }
    #clearBtn {
      background-color: var(--vscode-button-secondaryBackground);
      color: var(--vscode-button-secondaryForeground);
      border: none;
      padding: 6px 12px;
      cursor: pointer;
      border-radius: 2px;
      font-size: 12px;
    }
    #clearBtn:hover {
      background-color: var(--vscode-button-secondaryHoverBackground);
    }
    #chatContainer {
      flex: 1;
      overflow-y: auto;
      padding: 20px;
    }
    .message {
      margin-bottom: 16px;
      padding: 12px;
      border-radius: 6px;
      max-width: 85%;
      word-wrap: break-word;
    }
    .message.user {
      background-color: var(--vscode-input-background);
      margin-left: auto;
      border: 1px solid var(--vscode-input-border);
    }
    .message.assistant {
      background-color: var(--vscode-editorWidget-background);
      border: 1px solid var(--vscode-widget-border);
    }
    .message.error {
      background-color: var(--vscode-inputValidation-errorBackground);
      border: 1px solid var(--vscode-inputValidation-errorBorder);
      color: var(--vscode-errorForeground);
    }
    .message-role {
      font-weight: 600;
      font-size: 12px;
      margin-bottom: 6px;
      opacity: 0.8;
    }
    .message-content {
      line-height: 1.5;
      white-space: pre-wrap;
    }
    #typing {
      display: none;
      padding: 12px;
      font-style: italic;
      opacity: 0.7;
    }
    #inputContainer {
      padding: 15px 20px;
      background-color: var(--vscode-editorGroupHeader-tabsBackground);
      border-top: 1px solid var(--vscode-panel-border);
      display: flex;
      gap: 10px;
    }
    #messageInput {
      flex: 1;
      background-color: var(--vscode-input-background);
      color: var(--vscode-input-foreground);
      border: 1px solid var(--vscode-input-border);
      padding: 10px;
      font-family: var(--vscode-font-family);
      font-size: 13px;
      border-radius: 2px;
      resize: vertical;
      min-height: 40px;
      max-height: 200px;
    }
    #messageInput:focus {
      outline: 1px solid var(--vscode-focusBorder);
    }
    #sendBtn {
      background-color: var(--vscode-button-background);
      color: var(--vscode-button-foreground);
      border: none;
      padding: 10px 20px;
      cursor: pointer;
      border-radius: 2px;
      font-size: 13px;
      font-weight: 500;
    }
    #sendBtn:hover {
      background-color: var(--vscode-button-hoverBackground);
    }
    #sendBtn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  </style>
</head>
<body>
  <div id="header">
    <h1>DeepSeek AI Assistant</h1>
    <button id="clearBtn">Clear Chat</button>
  </div>
  <div id="chatContainer"></div>
  <div id="typing">DeepSeek is typing...</div>
  <div id="inputContainer">
    <textarea id="messageInput" placeholder="Ask DeepSeek anything..." rows="1"></textarea>
    <button id="sendBtn">Send</button>
  </div>

  <script>
    const vscode = acquireVsCodeApi();
    const chatContainer = document.getElementById('chatContainer');
    const messageInput = document.getElementById('messageInput');
    const sendBtn = document.getElementById('sendBtn');
    const clearBtn = document.getElementById('clearBtn');
    const typingIndicator = document.getElementById('typing');

    function addMessage(role, content) {
      const messageDiv = document.createElement('div');
      messageDiv.className = \`message \${role}\`;

      const roleDiv = document.createElement('div');
      roleDiv.className = 'message-role';
      roleDiv.textContent = role === 'user' ? 'You' : role === 'assistant' ? 'DeepSeek' : 'Error';

      const contentDiv = document.createElement('div');
      contentDiv.className = 'message-content';
      contentDiv.textContent = content;

      messageDiv.appendChild(roleDiv);
      messageDiv.appendChild(contentDiv);
      chatContainer.appendChild(messageDiv);
      chatContainer.scrollTop = chatContainer.scrollHeight;
    }

    function sendMessage() {
      const text = messageInput.value.trim();
      if (text) {
        vscode.postMessage({
          command: 'sendMessage',
          text: text
        });
        messageInput.value = '';
        messageInput.style.height = '40px';
      }
    }

    sendBtn.addEventListener('click', sendMessage);

    messageInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
      }
    });

    messageInput.addEventListener('input', () => {
      messageInput.style.height = '40px';
      messageInput.style.height = messageInput.scrollHeight + 'px';
    });

    clearBtn.addEventListener('click', () => {
      vscode.postMessage({ command: 'clearChat' });
    });

    window.addEventListener('message', event => {
      const message = event.data;
      switch (message.command) {
        case 'addMessage':
          addMessage(message.role, message.content);
          break;
        case 'clearChat':
          chatContainer.innerHTML = '';
          break;
        case 'showTyping':
          typingIndicator.style.display = 'block';
          break;
        case 'hideTyping':
          typingIndicator.style.display = 'none';
          break;
      }
    });
  </script>
</body>
</html>`;
  }

  public dispose() {
    ChatPanel.currentPanel = undefined;

    this._panel.dispose();

    while (this._disposables.length) {
      const disposable = this._disposables.pop();
      if (disposable) {
        disposable.dispose();
      }
    }
  }
}
