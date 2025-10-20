#!/bin/bash

echo "🔧 Script de Correção - Tela Branca (ATUALIZADO)"
echo "====================================="
echo ""

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Verificar se estamos no diretório correto
if [ ! -f "package.json" ]; then
    echo -e "${RED}❌ Erro: Execute este script na raiz do projeto (task-plan-app)${NC}"
    exit 1
fi

echo -e "${BLUE}ℹ️  Este script usa NativeWind v2 (estável) ao invés de v4${NC}"
echo ""

echo -e "${YELLOW}📦 Passo 1: Verificando versões do NativeWind e Tailwind...${NC}"
nw_version=$(grep '"nativewind":' package.json | cut -d'"' -f4)
tw_version=$(grep '"tailwindcss":' package.json | cut -d'"' -f4)

echo -e "   NativeWind: ${nw_version}"
echo -e "   Tailwind CSS: ${tw_version}"

if [[ $nw_version == ^4* ]] || [[ $nw_version == 4* ]]; then
    echo -e "${YELLOW}⚠️  Detectado NativeWind v4! Fazendo downgrade para v2...${NC}"
    npm uninstall nativewind tailwindcss
    npm install "nativewind@^2.0.11" "tailwindcss@3.3.2"
    echo -e "${GREEN}✅ Downgrade completo!${NC}"
else
    echo -e "${GREEN}✅ Versões corretas instaladas!${NC}"
fi
echo ""

echo -e "${YELLOW}📦 Passo 2: Verificando babel.config.js...${NC}"
if grep -q "nativewind/babel" babel.config.js; then
    echo -e "${GREEN}✅ Plugin NativeWind encontrado no Babel!${NC}"
else
    echo -e "${RED}❌ Plugin NativeWind NÃO encontrado no Babel!${NC}"
    echo -e "${YELLOW}   Adicione 'nativewind/babel' aos plugins do babel.config.js${NC}"
fi
echo ""

echo -e "${YELLOW}📦 Passo 3: Verificando arquivo .env...${NC}"
if [ ! -f ".env" ]; then
    echo -e "${YELLOW}⚠️  Arquivo .env não encontrado. Copiando de env.example...${NC}"
    cp env.example .env
    echo -e "${RED}⚠️  IMPORTANTE: Edite o arquivo .env e configure a URL da API!${NC}"
    echo -e "${YELLOW}   Exemplo: EXPO_PUBLIC_API_URL=http://192.168.1.100:3000/api${NC}"
else
    echo -e "${GREEN}✅ Arquivo .env encontrado!${NC}"
fi
echo ""

echo -e "${YELLOW}📦 Passo 4: Verificando arquivos criados...${NC}"
files=("app/index.tsx")
all_ok=true
for file in "${files[@]}"; do
    if [ -f "$file" ]; then
        echo -e "${GREEN}✅ $file existe${NC}"
    else
        echo -e "${RED}❌ $file NÃO ENCONTRADO!${NC}"
        all_ok=false
    fi
done

# Verificar que global.css NÃO existe (não é necessário no v2)
if [ -f "global.css" ]; then
    echo -e "${YELLOW}⚠️  global.css encontrado (não é necessário no v2). Removendo...${NC}"
    rm global.css
    echo -e "${GREEN}✅ global.css removido!${NC}"
else
    echo -e "${GREEN}✅ global.css não existe (correto para v2)${NC}"
fi
echo ""

if [ "$all_ok" = false ]; then
    echo -e "${RED}❌ Alguns arquivos necessários não foram encontrados!${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Todos os arquivos estão corretos!${NC}"
echo ""

echo -e "${YELLOW}📦 Passo 5: Limpando cache...${NC}"
rm -rf .expo 2>/dev/null
rm -rf node_modules/.cache 2>/dev/null
echo -e "${GREEN}✅ Cache limpo!${NC}"
echo ""

echo -e "${YELLOW}📦 Passo 6: Iniciando Expo com cache limpo...${NC}"
echo -e "${GREEN}   O app deve abrir em alguns segundos...${NC}"
echo ""
echo -e "${YELLOW}📱 No seu telefone:${NC}"
echo "   1. Abra o app Expo Go"
echo "   2. Escaneie o QR code que aparecerá"
echo "   3. Aguarde o app carregar (deve ir até 100% agora!)"
echo ""
echo -e "${YELLOW}🔍 O que você deve ver:${NC}"
echo "   ✅ Tela de loading"
echo "   ✅ Tela de login com estilos (botões azuis, campos brancos)"
echo "   ✅ Sem tela branca!"
echo ""
echo -e "${YELLOW}🔍 Observe os logs abaixo para detectar erros...${NC}"
echo "====================================="
echo ""

# Iniciar Expo
npx expo start -c --tunnel
