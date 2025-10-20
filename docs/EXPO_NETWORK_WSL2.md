# Configuração de Rede Expo + WSL2 + Genymotion

## Problema

Ao rodar o Expo no WSL2, ele anuncia o servidor Metro Bundler usando o IP do WSL2 (ex: `exp://192.168.0.19:8081`). O Genymotion rodando no Windows host não consegue acessar esse IP diretamente, causando:

- ✗ Tela azul no app
- ✗ App não abre
- ✗ Mensagem "Opening on Nexus 4" mas não carrega

## Soluções

### ✅ Solução 1: Usar localhost (Recomendada - IMPLEMENTADA)

Configurar o Expo para usar `127.0.0.1` em vez do IP da rede WSL2.

**Já configurado no `.env`:**

```bash
REACT_NATIVE_PACKAGER_HOSTNAME=127.0.0.1
```

**Como usar:**

1. Certifique-se de que o port forwarding está configurado:

   ```bash
   adb reverse tcp:8081 tcp:8081
   ```

2. Inicie o Expo normalmente:

   ```bash
   npm start
   # ou
   ./start-android.sh
   ```

3. O Expo agora anunciará: `exp://127.0.0.1:8081`

**Vantagens:**

- ✓ Não precisa de tunnel
- ✓ Comunicação rápida com a API
- ✓ Funciona com Genymotion
- ✓ Não expõe o servidor na rede

**Requisitos:**

- O emulador deve estar conectado via adb
- Port forwarding deve estar ativo (`adb reverse tcp:8081 tcp:8081`)

---

### Solução 2: Usar flag --localhost

Adicionar a flag `--localhost` ao comando do Expo (alternativa à variável de ambiente).

**Atualizar scripts no `package.json`:**

```json
{
  "scripts": {
    "start": "expo start --localhost",
    "android": "expo start --android --localhost",
    "android:clean": "expo start -c --android --localhost"
  }
}
```

---

### Solução 3: Port Forwarding WSL2 → Windows (Mais complexa)

Configurar o Windows para encaminhar portas do WSL2 para o host.

**No PowerShell como Administrador:**

```powershell
# Obter IP do WSL2
wsl hostname -I

# Configurar port forwarding (substituir <WSL2_IP> pelo IP obtido)
netsh interface portproxy add v4tov4 listenport=8081 listenaddress=0.0.0.0 connectport=8081 connectaddress=<WSL2_IP>

# Exemplo:
netsh interface portproxy add v4tov4 listenport=8081 listenaddress=0.0.0.0 connectport=8081 connectaddress=192.168.0.19

# Verificar configuração
netsh interface portproxy show all

# Para remover (se necessário)
netsh interface portproxy delete v4tov4 listenport=8081 listenaddress=0.0.0.0
```

**Problema:** O IP do WSL2 muda a cada reinicialização, então você precisaria reconfigurar frequentemente.

---

### ❌ Solução NÃO Recomendada: Tunnel

O tunnel do Expo funciona mas **prejudica a performance** e a comunicação com a API local.

```bash
# NÃO USE (a menos que seja absolutamente necessário)
npx expo start --tunnel
```

**Desvantagens:**

- Lento
- Requer internet
- Dificulta debug da API
- Adiciona latência

---

## Verificação

### Testar se está funcionando:

1. **Iniciar o Expo:**

   ```bash
   npx expo start -c
   ```

2. **Verificar o output:**

   ```
   ✓ Deve mostrar: Metro waiting on exp://127.0.0.1:8081
   ✗ NÃO deve mostrar: Metro waiting on exp://192.168.0.19:8081
   ```

3. **No emulador:**
   - O app deve abrir normalmente
   - Não deve mostrar tela azul

### Testar comunicação com API:

1. **Verificar logs do console:**

   ```bash
   npx expo start -c
   ```

   Deve mostrar no início:

   ```
   baseURL http://127.0.0.1:3000
   ```

2. **Testar login/registro:**
   - O app deve conseguir se comunicar com a API
   - Não deve dar erro de rede

---

## Troubleshooting

### Problema: App ainda mostra tela azul

**Soluções:**

1. Limpar cache do Expo:

   ```bash
   npx expo start -c
   ```

2. Verificar port forwarding:

   ```bash
   adb reverse --remove-all
   adb reverse tcp:8081 tcp:8081
   ```

3. Reinstalar o app no emulador:
   ```bash
   adb uninstall com.taskplan.app
   npx expo run:android
   ```

### Problema: "Could not connect to development server"

**Soluções:**

1. Verificar se o Metro Bundler está rodando
2. Verificar se o emulador está conectado:

   ```bash
   adb devices
   ```

3. Reconfigurar port forwarding:
   ```bash
   adb reverse tcp:8081 tcp:8081
   ```

### Problema: API não responde

**Verificar:**

1. A API está rodando?

   ```bash
   # No diretório da API
   npm run dev
   ```

2. O endereço está correto no `.env`?

   ```bash
   cat .env | grep EXPO_PUBLIC_API_URL
   # Deve mostrar: EXPO_PUBLIC_API_URL=http://127.0.0.1:3000
   ```

3. Port forwarding da API (se necessário):
   ```bash
   adb reverse tcp:3000 tcp:3000
   ```

---

## Configuração Atual

### Arquivos Configurados:

1. **`.env`:**

   ```bash
   EXPO_PUBLIC_API_URL=http://127.0.0.1:3000
   REACT_NATIVE_PACKAGER_HOSTNAME=127.0.0.1
   ```

2. **Port Forwarding (automático no `start-android.sh`):**
   ```bash
   adb reverse tcp:8081 tcp:8081
   ```

### Como Iniciar:

**Método Recomendado:**

```bash
./start-android.sh          # Inicialização normal
./start-android.sh --clean  # Com cache limpo
```

**Método Manual:**

```bash
# 1. Configurar port forwarding
adb reverse tcp:8081 tcp:8081

# 2. Iniciar Expo
npm start              # Ou npm run android
```

---

## Referências

- [Expo Network Configuration](https://docs.expo.dev/guides/customizing-metro/#host)
- [ADB Reverse Proxy](https://developer.android.com/tools/adb#reverse)
- [WSL2 Networking](https://docs.microsoft.com/en-us/windows/wsl/networking)

---

## Resumo

✅ **O que foi feito:**

- Adicionado `REACT_NATIVE_PACKAGER_HOSTNAME=127.0.0.1` no `.env`
- Configurado port forwarding no script `start-android.sh`

✅ **Resultado esperado:**

- Expo usa `exp://127.0.0.1:8081` (em vez de `192.168.0.19:8081`)
- Genymotion consegue conectar via port forwarding
- API funciona normalmente com `http://127.0.0.1:3000`
- Sem necessidade de tunnel
