# TaskPlan App 📱

Um aplicativo React Native moderno para gerenciamento de tarefas em equipe, construído com Expo, TypeScript e tecnologias de ponta.

## 🚀 Funcionalidades

### ✅ FASE 8 - Funcionalidades Avançadas (CONCLUÍDA)

- **Notificações Push**: Sistema completo de notificações com Expo Notifications
- **Modo Offline**: Persistência de dados com React Query e AsyncStorage
- **Deep Linking**: Navegação direta para tarefas específicas
- **Animações Avançadas**: Interface fluida com Moti e React Native Reanimated
- **Swipe Gestures**: Interações intuitivas com gestos de deslizar
- **Pull-to-Refresh**: Atualização animada de dados
- **Skeleton Loading**: Estados de carregamento elegantes
- **Indicadores Offline**: Feedback visual de conectividade

### 🏗️ Arquitetura

- **React Native + Expo**: Framework moderno para desenvolvimento mobile
- **TypeScript**: Tipagem estática para maior segurança
- **React Query**: Gerenciamento de estado e cache inteligente
- **Zustand**: Gerenciamento de estado global leve
- **React Hook Form**: Formulários performáticos com validação
- **Zod**: Validação de schemas em tempo de execução
- **NativeWind**: Styling com Tailwind CSS
- **Moti**: Animações fluidas e performáticas

## 📦 Instalação

### Pré-requisitos

- Node.js 18+
- npm ou yarn
- Expo CLI
- EAS CLI (para builds)

### Configuração

1. **Clone o repositório**

```bash
git clone <repository-url>
cd task-plan-app
```

2. **Instale as dependências**

```bash
npm install
```

3. **Configure as variáveis de ambiente**

```bash
cp env.example .env
# Edite o arquivo .env com suas configurações
```

4. **Inicie o servidor de desenvolvimento**

```bash
npm start
```

## 🧪 Testes

### Executar testes

```bash
# Todos os testes
npm test

# Modo watch
npm run test:watch

# Com coverage
npm run test:coverage
```

### Estrutura de testes

```
src/
├── components/
│   └── __tests__/
├── services/
│   └── __tests__/
└── hooks/
    └── __tests__/
```

## 🔧 Scripts Disponíveis

```bash
# Desenvolvimento
npm start                 # Inicia o servidor Expo
npm run android          # Executa no Android
npm run ios              # Executa no iOS
npm run web              # Executa no navegador

# Qualidade de código
npm run lint              # Executa ESLint
npm run lint:fix          # Corrige problemas de lint
npm run format            # Formata código com Prettier
npm run type-check        # Verifica tipos TypeScript

# Testes
npm test                  # Executa testes
npm run test:watch        # Testes em modo watch
npm run test:coverage     # Testes com coverage

# Build e Deploy
npm run build:dev         # Build de desenvolvimento
npm run build:preview     # Build de preview
npm run build:prod        # Build de produção
```

## 🏗️ Build e Deploy

### EAS Build

```bash
# Instalar EAS CLI
npm install -g @expo/eas-cli

# Configurar projeto
eas build:configure

# Builds
eas build --profile development
eas build --profile preview
eas build --profile production
```

### Perfis de Build

- **development**: Para desenvolvimento e testes
- **preview**: Para testes internos
- **production**: Para lojas de aplicativos

## 📱 Funcionalidades por Tela

### 🏠 Home

- Dashboard com estatísticas
- Tarefas do dia
- Acesso rápido às funcionalidades

### 📋 Tarefas

- Lista de tarefas com filtros
- Swipe gestures para ações
- Pull-to-refresh animado
- Skeleton loading

### 🏘️ Casa

- Gerenciamento de membros
- Código de convite
- Estatísticas da casa

### ⚙️ Configurações

- Perfil do usuário
- Preferências do app
- Configurações de notificações

## 🔧 Configuração Avançada

### Variáveis de Ambiente

```env
# API
API_URL=http://localhost:3000/api
API_TIMEOUT=10000

# Expo
EXPO_PUBLIC_PROJECT_ID=your-project-id

# Features
EXPO_PUBLIC_OFFLINE_MODE=true
EXPO_PUBLIC_NOTIFICATIONS_ENABLED=true
```

### Deep Links

O app suporta deep links para navegação direta:

- `taskplan://tasks/{taskId}` - Abrir tarefa específica
- `taskplan://house` - Abrir tela da casa

## 🧪 Testes

### Configuração

- **Jest**: Framework de testes
- **React Native Testing Library**: Utilitários para testes
- **Coverage**: 80% de cobertura mínima

### Executar testes

```bash
npm test                    # Todos os testes
npm run test:watch         # Modo watch
npm run test:coverage      # Com coverage
```

## 📊 Qualidade de Código

### Pre-commit Hooks

- **Husky**: Git hooks
- **lint-staged**: Lint apenas arquivos modificados
- **ESLint**: Análise de código
- **Prettier**: Formatação automática

### Configuração

```json
{
  "lint-staged": {
    "*.{ts,tsx,js,jsx}": ["eslint --fix", "prettier --write"]
  }
}
```

## 🚀 Deploy

### Desenvolvimento

```bash
eas build --profile development
```

### Preview

```bash
eas build --profile preview
```

### Produção

```bash
eas build --profile production
eas submit --profile production
```

## 📚 Documentação Adicional

### Estrutura do Projeto

```
src/
├── components/          # Componentes reutilizáveis
├── services/           # Serviços e APIs
├── hooks/             # Custom hooks
├── store/             # Estado global
├── types/             # Definições TypeScript
└── utils/             # Utilitários
```

### Padrões de Código

- **TypeScript**: Tipagem estática
- **ESLint**: Regras de código
- **Prettier**: Formatação consistente
- **Conventional Commits**: Padrão de commits

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature
3. Commit suas mudanças
4. Push para a branch
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 📞 Suporte

Para suporte e dúvidas:

- Abra uma issue no GitHub
- Consulte a documentação do Expo
- Verifique os logs de erro

---

**TaskPlan App** - Gerenciamento de tarefas moderno e eficiente! 🎯
