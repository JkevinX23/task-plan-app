# Configuração Android no WSL2 - Corrigido ✅

## O que foi corrigido?

O problema do erro `spawn /mnt/c/Users/Kevin/AppData/Local/Android/Sdk/platform-tools/adb ENOENT` foi resolvido criando um script wrapper que permite ao Expo/React Native encontrar e usar o ADB do Windows corretamente no WSL2.

## Mudanças realizadas

### 1. Script Wrapper do ADB

Criado em `~/bin/adb` - Este script chama o adb.exe do Windows com os parâmetros corretos.

### 2. Configuração do PATH no `.zshrc`

- Descomentada a linha que adiciona `~/bin` ao PATH (linha 2)
- Adicionadas variáveis de ambiente `ANDROID_ADB` e `ADB_PATH`
- Comentado o antigo alias do adb

### 3. Variáveis de Ambiente

```bash
export PATH=$HOME/bin:$HOME/.local/bin:/usr/local/bin:$PATH
export ANDROID_HOME="/mnt/c/Users/Kevin/AppData/Local/Android/Sdk"
export ANDROID_SDK_ROOT="$ANDROID_HOME"
export ANDROID_ADB="$HOME/bin/adb"
export ADB_PATH="$HOME/bin"
```

## Como usar

### 1. Recarregue a configuração do shell

**Opção A - Terminal atual:**

```bash
source ~/.zshrc
```

**Opção B - Novo terminal:**
Simplesmente abra uma nova janela/aba do terminal.

### 2. Verifique se está funcionando

```bash
which adb
# Deve mostrar: /home/kevin/bin/adb

adb devices
# Deve listar: 192.168.56.101:5555     device
```

### 3. Execute o app no Android

```bash
cd ~/task-plan-app
npm run android
```

ou

```bash
cd ~/task-plan-app
npx expo start --android
```

## Verificação Rápida

Se quiser verificar se tudo está configurado corretamente:

```bash
echo "PATH do adb: $(which adb)"
echo "Dispositivos: $(adb devices | tail -n +2)"
```

## Troubleshooting

### Se o erro persistir:

1. **Certifique-se de recarregar o shell:**

   ```bash
   source ~/.zshrc
   ```

2. **Verifique se o device está conectado:**
   ```bash
   adb devices
   ```
3. **Reinicie o servidor ADB se necessário:**

   ```bash
   adb kill-server
   adb start-server
   adb devices
   ```

4. **Limpe o cache do Metro bundler:**
   ```bash
   cd ~/task-plan-app
   npx expo start -c
   ```

### Se o emulador não aparecer:

1. Certifique-se de que o emulador Android está rodando no Windows
2. Conecte o emulador ao ADB:
   ```bash
   adb connect 192.168.56.101:5555
   ```

## Notas Importantes

- ⚠️ Este setup funciona porque você está usando o ADB do Windows através do WSL2
- ⚠️ Sempre que abrir um novo terminal, o wrapper será automaticamente disponível
- ✅ Não é mais necessário usar `cmd.exe` manualmente para chamar o adb
- ✅ O Expo/React Native agora consegue encontrar o adb automaticamente

## Estrutura de Arquivos Modificados

```
~/
├── .zshrc                     # Configuração do shell atualizada
└── bin/
    └── adb                    # Script wrapper do ADB
```

## Próximos Passos

1. Recarregue seu shell: `source ~/.zshrc` ou abra um novo terminal
2. Execute: `npm run android`
3. Aproveite o desenvolvimento! 🚀
