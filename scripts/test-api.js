#!/usr/bin/env node

/**
 * Script simples para testar a API
 */

const axios = require('axios');

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

async function testApi() {
  console.log('🔍 Testando API...\n');

  try {
    // Teste de conectividade
    console.log('1. Testando conectividade...');
    const healthResponse = await axios.get(`${API_BASE_URL}/health`);
    console.log('✅ Health check:', healthResponse.data);

    // Teste de registro
    console.log('\n2. Testando registro...');
    try {
      const registerData = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'TestPassword123!',
        houseName: 'Test House',
      };

      const registerResponse = await axios.post(
        `${API_BASE_URL}/api/auth/register`,
        registerData
      );
      console.log('✅ Registro:', registerResponse.data.message);
    } catch (error) {
      if (error.response?.status === 409) {
        console.log('⚠️  Usuário já existe (esperado)');
      } else {
        console.log(
          '❌ Erro no registro:',
          error.response?.data?.message || error.message
        );
      }
    }

    // Teste de login
    console.log('\n3. Testando login...');
    try {
      const loginData = {
        email: 'test@example.com',
        password: 'TestPassword123!',
      };

      const loginResponse = await axios.post(
        `${API_BASE_URL}/api/auth/login`,
        loginData
      );
      console.log('✅ Login:', loginResponse.data.message);

      const accessToken = loginResponse.data.data.tokens.accessToken;
      console.log('🔑 Token obtido:', accessToken.substring(0, 20) + '...');

      // Teste de endpoint autenticado
      console.log('\n4. Testando endpoint autenticado...');
      try {
        const userResponse = await axios.get(`${API_BASE_URL}/api/users/me`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        console.log('✅ Usuário autenticado:', userResponse.data.data.name);
      } catch (error) {
        console.log(
          '❌ Erro ao buscar usuário:',
          error.response?.data?.message || error.message
        );
      }

      // Teste de push token
      console.log('\n5. Testando push token...');
      try {
        const pushTokenData = {
          token: 'test-push-token-123',
          platform: 'ios',
        };

        const pushTokenResponse = await axios.post(
          `${API_BASE_URL}/api/users/me/push-token`,
          pushTokenData,
          {
            headers: { Authorization: `Bearer ${accessToken}` },
          }
        );
        console.log(
          '✅ Push token registrado:',
          pushTokenResponse.data.message
        );
      } catch (error) {
        console.log(
          '❌ Erro ao registrar push token:',
          error.response?.data?.message || error.message
        );
      }
    } catch (error) {
      console.log(
        '❌ Erro no login:',
        error.response?.data?.message || error.message
      );
    }

    console.log('\n🎉 Testes concluídos!');
  } catch (error) {
    console.log('❌ Erro geral:', error.message);
    process.exit(1);
  }
}

testApi();
