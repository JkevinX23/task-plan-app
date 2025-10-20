# Configuração Android no WSL2

Este documento explica a solução implementada para executar React Native/Expo com Android no WSL2.

## Problema Original

O Expo tentava acessar o `adb` (Android Debug Bridge) do Windows através do caminho `/mnt/c/Users/Kevin/AppData/Local/Android/Sdk/platform-tools/adb`, que não funciona diretamente no WSL2 devido a problemas de incompatibilidade entre executáveis do Windows e Linux.

## Solução Implementada

### 1. Script Wrapper do ADB

Criado em `~/bin/adb` - Este script chama o `adb.exe` do Windows através do `cmd.exe`:

```bash
#!/bin/bash
cmd.exe /C 'C:\Users\Kevin\AppData\Local\Android\Sdk\platform-tools\adb.exe' "$@"
```

### 2. Estrutura de SDK Local

Criada uma estrutura de diretórios em `~/.android-sdk/` que espelha o Android SDK:

- `~/.android-sdk/platform-tools/adb` → link simbólico para `~/bin/adb`

### 3. Variáveis de Ambiente

Configuradas no `~/.zshrc`:

- `ANDROID_HOME="$HOME/.android-sdk"` - Aponta para a estrutura local
- `ANDROID_SDK_ROOT="$ANDROID_HOME"` - Mesma referência
- `ANDROID_HOME_WINDOWS` - Mantém referência ao SDK do Windows

## Como Usar

### Iniciar o Projeto

#### Método 1: Script Automatizado (Recomendado)

1. **Abra um novo terminal** (ou execute `source ~/.zshrc` no terminal atual)
2. Navegue até o projeto:
   ```bash
   cd ~/task-plan-app
   ```
3. Execute o script de inicialização:
   ```bash
   ./start-android.sh          # Inicialização normal
   ./start-android.sh --clean  # Com cache limpo
   ```

O script irá:

- ✓ Verificar se o adb está configurado
- ✓ Verificar se há dispositivos conectados
- ✓ Configurar port forwarding automaticamente
- ✓ Iniciar o Expo com o Android

#### Método 2: Manual

1. **Abra um novo terminal** (ou execute `source ~/.zshrc` no terminal atual)
2. Navegue até o projeto:
   ```bash
   cd ~/task-plan-app
   ```
3. Configure o port forwarding:
   ```bash
   adb reverse tcp:8081 tcp:8081
   ```
4. Inicie o Expo:
   ```bash
   npm start              # Normal
   npm run start:clean    # Com cache limpo
   npm run android        # Abre automaticamente no Android
   npm run android:clean  # Abre no Android com cache limpo
   ```

### Verificar Configuração

Se tiver problemas, execute estes comandos para verificar:

```bash
# Verificar qual adb está sendo usado
which adb
# Deve mostrar: /home/kevin/bin/adb

# Verificar dispositivos conectados
adb devices
# Deve mostrar seu emulador/dispositivo: 192.168.56.101:5555

# Verificar variável ANDROID_HOME
echo $ANDROID_HOME
# Deve mostrar: /home/kevin/.android-sdk
```

### Solução de Problemas

#### Erro: "spawn adb ENOENT"

1. Certifique-se de que executou `source ~/.zshrc` após as configurações
2. Verifique se `~/bin/adb` existe e é executável:
   ```bash
   ls -l ~/bin/adb
   chmod +x ~/bin/adb  # Se necessário
   ```

#### Erro: "No devices found"

1. Verifique se o emulador está rodando
2. No Windows, execute: `adb connect 192.168.56.101:5555`
3. No WSL2, execute: `adb devices` para confirmar conexão

#### Terminal não reconhece mudanças

Execute sempre em um novo terminal ou execute:

```bash
source ~/.zshrc
```

## Estrutura de Arquivos

```
~/.zshrc                          # Configurações do shell
~/bin/adb                         # Script wrapper do adb
~/.android-sdk/
  └── platform-tools/
      └── adb                     # Link simbólico para ~/bin/adb
```

## Notas Importantes

1. **Novos Terminais**: Sempre que abrir um novo terminal, as configurações serão aplicadas automaticamente
2. **Terminal Atual**: Se já estava em um terminal, execute `source ~/.zshrc`
3. **Windows SDK**: O Android SDK do Windows continua sendo usado, apenas é acessado através do wrapper
4. **Performance**: Pode haver um pequeno delay ao executar comandos adb devido ao wrapper Windows/WSL2

## Comandos Úteis

```bash
# Ver versão do adb
adb version

# Listar dispositivos
adb devices

# Reiniciar servidor adb
adb kill-server && adb start-server

# Instalar app manualmente
adb install caminho/para/app.apk

# Ver logs do Android
adb logcat
```

## Manutenção

Esta configuração é permanente e não requer manutenção, exceto se:

- Você reinstalar o Android SDK do Windows em outro local
- Você mudar o usuário do Windows
- Você precisar atualizar o caminho do SDK

Nestes casos, atualize os caminhos em:

1. `~/bin/adb` - O caminho do `adb.exe`
2. `~/.zshrc` - A variável `ANDROID_HOME_WINDOWS`
