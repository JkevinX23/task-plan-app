const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Configuração para resolver problemas com import.meta
config.resolver.unstable_conditionNames = [
  'browser',
  'require',
  'react-native',
];

// Habilitar package exports
config.resolver.unstable_enablePackageExports = true;

// Configuração específica para resolver problemas com Zustand
const resolveRequestWithPackageExports = (context, moduleName, platform) => {
  // Para Zustand, usar a versão CommonJS
  if (moduleName === 'zustand') {
    const ctx = {
      ...context,
      unstable_enablePackageExports: false,
    };
    return ctx.resolveRequest(ctx, moduleName, platform);
  }

  return context.resolveRequest(context, moduleName, platform);
};

config.resolver.resolveRequest = resolveRequestWithPackageExports;

module.exports = config;
