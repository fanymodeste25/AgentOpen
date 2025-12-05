# DeepSeek AI Assistant for VSCode

Une extension VSCode qui intègre l'API DeepSeek pour vous permettre de discuter avec l'IA directement dans votre éditeur.

## Fonctionnalités

- Interface de chat interactive avec DeepSeek AI
- Support des modèles `deepseek-chat` et `deepseek-coder`
- Configuration personnalisable (température, tokens max, etc.)
- Historique de conversation
- Interface utilisateur moderne et intuitive

## Installation

### Prérequis

- VSCode 1.85.0 ou supérieur
- Node.js 20.x ou supérieur
- Un compte DeepSeek avec une clé API

### Obtenir une clé API DeepSeek

1. Visitez [https://platform.deepseek.com](https://platform.deepseek.com)
2. Créez un compte ou connectez-vous
3. Accédez à la section API Keys
4. Créez une nouvelle clé API et copiez-la

### Installation de l'extension

#### Depuis le code source

1. Clonez ce dépôt :
   ```bash
   git clone https://github.com/fanymodeste25/AgentOpen.git
   cd AgentOpen
   ```

2. Installez les dépendances :
   ```bash
   npm install
   ```

3. Compilez l'extension :
   ```bash
   npm run compile
   ```

4. Ouvrez le projet dans VSCode :
   ```bash
   code .
   ```

5. Appuyez sur `F5` pour lancer l'extension en mode debug

#### Package l'extension

Pour créer un fichier .vsix installable :

```bash
npm install -g @vscode/vsce
vsce package
```

Puis installez le fichier .vsix généré via VSCode :
- Ouvrez VSCode
- Allez dans Extensions (Ctrl+Shift+X)
- Cliquez sur les trois points en haut à droite
- Sélectionnez "Install from VSIX..."
- Choisissez le fichier .vsix

## Configuration

Après l'installation, configurez votre clé API :

1. Ouvrez les paramètres VSCode (`Ctrl+,` ou `Cmd+,`)
2. Recherchez "DeepSeek"
3. Configurez les paramètres suivants :

### Paramètres disponibles

| Paramètre | Description | Valeur par défaut |
|-----------|-------------|-------------------|
| `deepseek.apiKey` | Votre clé API DeepSeek (requis) | "" |
| `deepseek.apiEndpoint` | URL de l'API DeepSeek | https://api.deepseek.com/v1 |
| `deepseek.model` | Modèle à utiliser | deepseek-chat |
| `deepseek.maxTokens` | Nombre maximum de tokens | 2048 |
| `deepseek.temperature` | Température d'échantillonnage (0-2) | 1.0 |

## Utilisation

### Ouvrir le chat

Plusieurs façons d'ouvrir le chat DeepSeek :

1. **Palette de commandes** :
   - Appuyez sur `Ctrl+Shift+P` (Windows/Linux) ou `Cmd+Shift+P` (Mac)
   - Tapez "DeepSeek: Open Chat"
   - Appuyez sur Entrée

2. **Commande Ask Question** :
   - Appuyez sur `Ctrl+Shift+P`
   - Tapez "DeepSeek: Ask Question"
   - Entrez votre question dans la boîte de dialogue

### Interface de chat

L'interface de chat comprend :

- **Zone de messages** : Affiche l'historique de la conversation
  - Vos messages apparaissent à droite
  - Les réponses de DeepSeek à gauche

- **Zone de saisie** : En bas de la fenêtre
  - Tapez votre message
  - Appuyez sur `Enter` pour envoyer (ou cliquez sur "Send")
  - `Shift+Enter` pour un saut de ligne

- **Bouton Clear Chat** : Efface l'historique de conversation

## Exemples d'utilisation

### Pour le code

```
Question : Comment optimiser cette fonction Python ?

[Collez votre code]
```

### Pour l'apprentissage

```
Question : Explique-moi le concept de closures en JavaScript
```

### Pour le débogage

```
Question : J'ai cette erreur : [collez l'erreur]
Peux-tu m'aider à la résoudre ?
```

## Modèles disponibles

### deepseek-chat
Modèle général pour conversations et tâches diverses.

### deepseek-coder
Modèle optimisé pour les tâches de programmation et de code.

## Dépannage

### L'extension ne fonctionne pas

1. Vérifiez que votre clé API est correctement configurée
2. Vérifiez votre connexion Internet
3. Consultez la console de développement : `Help > Toggle Developer Tools`

### Erreur d'API

- **401 Unauthorized** : Votre clé API est invalide ou expirée
- **429 Too Many Requests** : Vous avez dépassé votre quota
- **500 Internal Server Error** : Problème côté serveur DeepSeek

### Performance lente

- Réduisez `maxTokens` dans les paramètres
- Utilisez un modèle différent

## Développement

### Structure du projet

```
.
├── src/
│   ├── extension.ts       # Point d'entrée de l'extension
│   ├── deepseekClient.ts  # Client API DeepSeek
│   └── chatPanel.ts       # Interface de chat (webview)
├── package.json           # Manifest de l'extension
├── tsconfig.json          # Configuration TypeScript
└── README.md
```

### Scripts disponibles

- `npm run compile` : Compile TypeScript en JavaScript
- `npm run watch` : Mode watch pour le développement
- `npm run lint` : Vérifie le code avec ESLint

### Contribuer

Les contributions sont les bienvenues ! Pour contribuer :

1. Forkez le projet
2. Créez une branche feature (`git checkout -b feature/AmazingFeature`)
3. Committez vos changements (`git commit -m 'Add some AmazingFeature'`)
4. Pushez vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrez une Pull Request

## Sécurité

- Ne partagez jamais votre clé API publiquement
- La clé API est stockée dans les paramètres utilisateur de VSCode
- Les conversations ne sont pas stockées localement (sauf l'historique de session)

## Licence

MIT License - Voir le fichier [LICENSE](LICENSE) pour plus de détails.

## Auteur

ETSE ADJOVI

## Support

Pour toute question ou problème :
- Ouvrez une issue sur GitHub
- Consultez la documentation DeepSeek : https://platform.deepseek.com/docs

## Changelog

### Version 0.1.0 (Initial Release)
- Interface de chat interactive
- Support de l'API DeepSeek
- Configuration personnalisable
- Support des modèles deepseek-chat et deepseek-coder
