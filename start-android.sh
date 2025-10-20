#!/bin/bash

# Script para iniciar o app React Native no Android com verificações

echo "========================================="
echo "  Task Plan App - Inicialização Android"
echo "========================================="
echo ""

# Cores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Verificar se adb está disponível
echo "1. Verificando adb..."
if ! command -v adb &> /dev/null; then
    echo -e "${RED}✗ adb não encontrado no PATH${NC}"
    echo "Execute: source ~/.zshrc"
    exit 1
fi
echo -e "${GREEN}✓ adb encontrado: $(which adb)${NC}"
echo ""

# Verificar dispositivos conectados
echo "2. Verificando dispositivos Android..."
DEVICES=$(adb devices | grep -v "List of devices" | grep "device$" | wc -l)
if [ "$DEVICES" -eq 0 ]; then
    echo -e "${RED}✗ Nenhum dispositivo conectado${NC}"
    echo "Certifique-se de que o emulador está rodando ou execute:"
    echo "  adb connect 192.168.56.101:5555"
    exit 1
fi
echo -e "${GREEN}✓ $DEVICES dispositivo(s) conectado(s)${NC}"
adb devices | grep "device$"
echo ""

# Limpar port forwarding anterior
echo "3. Configurando port forwarding..."
adb reverse --remove-all 2>/dev/null
adb reverse tcp:8081 tcp:8081
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Port forwarding configurado (8081)${NC}"
else
    echo -e "${YELLOW}⚠ Falha ao configurar port forwarding${NC}"
fi
echo ""

# Verificar se já existe um processo Metro rodando
echo "4. Verificando processos Metro..."
METRO_PID=$(pgrep -f "metro" | head -1)
if [ ! -z "$METRO_PID" ]; then
    echo -e "${YELLOW}⚠ Metro já está rodando (PID: $METRO_PID)${NC}"
    read -p "Deseja parar e reiniciar? (s/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[SsYy]$ ]]; then
        pkill -f "metro"
        echo -e "${GREEN}✓ Metro parado${NC}"
        sleep 2
    fi
fi
echo ""

# Iniciar Expo
echo "5. Iniciando Expo..."
echo "=========================================\n"

if [ "$1" == "--clean" ] || [ "$1" == "-c" ]; then
    echo "Iniciando com cache limpo..."
    npm run android:clean
else
    echo "Para iniciar com cache limpo, use: ./start-android.sh --clean"
    echo ""
    npm run android
fi

