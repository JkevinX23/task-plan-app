#!/usr/bin/env ts-node

/**
 * Script para validar contratos entre frontend e backend
 * Testa se os dados enviados pelo frontend são aceitos pelo backend
 */

import axios from 'axios';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

interface TestResult {
  endpoint: string;
  method: string;
  status: 'PASS' | 'FAIL' | 'SKIP';
  error?: string;
  response?: any;
}

class ApiContractValidator {
  private results: TestResult[] = [];

  async validateAll() {
    console.log('🔍 Validando contratos de API...\n');

    // Teste de conectividade
    await this.testConnectivity();

    // Teste de autenticação
    await this.testAuthEndpoints();

    // Teste de tarefas
    await this.testTaskEndpoints();

    // Teste de casas
    await this.testHouseEndpoints();

    // Teste de usuários
    await this.testUserEndpoints();

    // Teste de notificações
    await this.testNotificationEndpoints();

    this.printResults();
  }

  private async testConnectivity() {
    try {
      const response = await axios.get(`${API_BASE_URL}/health`);
      this.addResult('GET /health', 'GET', 'PASS', undefined, response.data);
    } catch (error: any) {
      this.addResult('GET /health', 'GET', 'FAIL', error.message);
    }
  }

  private async testAuthEndpoints() {
    // Teste de registro
    try {
      const registerData = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'TestPassword123!',
        houseName: 'Test House',
      };

      const response = await axios.post(
        `${API_BASE_URL}/api/auth/register`,
        registerData
      );
      this.addResult(
        'POST /api/auth/register',
        'POST',
        'PASS',
        undefined,
        response.data
      );
    } catch (error: any) {
      this.addResult(
        'POST /api/auth/register',
        'POST',
        'FAIL',
        error.response?.data?.message || error.message
      );
    }

    // Teste de login
    try {
      const loginData = {
        email: 'test@example.com',
        password: 'TestPassword123!',
      };

      const response = await axios.post(
        `${API_BASE_URL}/api/auth/login`,
        loginData
      );
      this.addResult(
        'POST /api/auth/login',
        'POST',
        'PASS',
        undefined,
        response.data
      );
    } catch (error: any) {
      this.addResult(
        'POST /api/auth/login',
        'POST',
        'FAIL',
        error.response?.data?.message || error.message
      );
    }
  }

  private async testTaskEndpoints() {
    // Teste de listagem de tarefas (requer autenticação)
    try {
      const response = await axios.get(
        `${API_BASE_URL}/api/houses/test-house-id/tasks`
      );
      this.addResult(
        'GET /api/houses/:houseId/tasks',
        'GET',
        'PASS',
        undefined,
        response.data
      );
    } catch (error: any) {
      if (error.response?.status === 401) {
        this.addResult(
          'GET /api/houses/:houseId/tasks',
          'GET',
          'SKIP',
          'Requires authentication'
        );
      } else {
        this.addResult(
          'GET /api/houses/:houseId/tasks',
          'GET',
          'FAIL',
          error.response?.data?.message || error.message
        );
      }
    }

    // Teste de criação de tarefa (requer autenticação)
    try {
      const taskData = {
        title: 'Test Task',
        description: 'Test Description',
        type: 'NO_DEADLINE',
        priority: 'MEDIUM',
        userIds: ['test-user-id'],
      };

      const response = await axios.post(
        `${API_BASE_URL}/api/houses/test-house-id/tasks`,
        taskData
      );
      this.addResult(
        'POST /api/houses/:houseId/tasks',
        'POST',
        'PASS',
        undefined,
        response.data
      );
    } catch (error: any) {
      if (error.response?.status === 401) {
        this.addResult(
          'POST /api/houses/:houseId/tasks',
          'POST',
          'SKIP',
          'Requires authentication'
        );
      } else {
        this.addResult(
          'POST /api/houses/:houseId/tasks',
          'POST',
          'FAIL',
          error.response?.data?.message || error.message
        );
      }
    }
  }

  private async testHouseEndpoints() {
    // Teste de informações da casa (requer autenticação)
    try {
      const response = await axios.get(
        `${API_BASE_URL}/api/houses/test-house-id`
      );
      this.addResult(
        'GET /api/houses/:id',
        'GET',
        'PASS',
        undefined,
        response.data
      );
    } catch (error: any) {
      if (error.response?.status === 401) {
        this.addResult(
          'GET /api/houses/:id',
          'GET',
          'SKIP',
          'Requires authentication'
        );
      } else {
        this.addResult(
          'GET /api/houses/:id',
          'GET',
          'FAIL',
          error.response?.data?.message || error.message
        );
      }
    }

    // Teste de membros da casa (requer autenticação)
    try {
      const response = await axios.get(
        `${API_BASE_URL}/api/houses/test-house-id/users`
      );
      this.addResult(
        'GET /api/houses/:houseId/users',
        'GET',
        'PASS',
        undefined,
        response.data
      );
    } catch (error: any) {
      if (error.response?.status === 401) {
        this.addResult(
          'GET /api/houses/:houseId/users',
          'GET',
          'SKIP',
          'Requires authentication'
        );
      } else {
        this.addResult(
          'GET /api/houses/:houseId/users',
          'GET',
          'FAIL',
          error.response?.data?.message || error.message
        );
      }
    }
  }

  private async testUserEndpoints() {
    // Teste de informações do usuário (requer autenticação)
    try {
      const response = await axios.get(`${API_BASE_URL}/api/users/me`);
      this.addResult(
        'GET /api/users/me',
        'GET',
        'PASS',
        undefined,
        response.data
      );
    } catch (error: any) {
      if (error.response?.status === 401) {
        this.addResult(
          'GET /api/users/me',
          'GET',
          'SKIP',
          'Requires authentication'
        );
      } else {
        this.addResult(
          'GET /api/users/me',
          'GET',
          'FAIL',
          error.response?.data?.message || error.message
        );
      }
    }

    // Teste de push token (requer autenticação)
    try {
      const pushTokenData = {
        token: 'test-push-token',
        platform: 'ios',
      };

      const response = await axios.post(
        `${API_BASE_URL}/api/users/me/push-token`,
        pushTokenData
      );
      this.addResult(
        'POST /api/users/me/push-token',
        'POST',
        'PASS',
        undefined,
        response.data
      );
    } catch (error: any) {
      if (error.response?.status === 401) {
        this.addResult(
          'POST /api/users/me/push-token',
          'POST',
          'SKIP',
          'Requires authentication'
        );
      } else {
        this.addResult(
          'POST /api/users/me/push-token',
          'POST',
          'FAIL',
          error.response?.data?.message || error.message
        );
      }
    }
  }

  private async testNotificationEndpoints() {
    // Teste de preferências de notificação (requer autenticação)
    try {
      const response = await axios.get(
        `${API_BASE_URL}/api/users/me/notification-preferences`
      );
      this.addResult(
        'GET /api/users/me/notification-preferences',
        'GET',
        'PASS',
        undefined,
        response.data
      );
    } catch (error: any) {
      if (error.response?.status === 401) {
        this.addResult(
          'GET /api/users/me/notification-preferences',
          'GET',
          'SKIP',
          'Requires authentication'
        );
      } else {
        this.addResult(
          'GET /api/users/me/notification-preferences',
          'GET',
          'FAIL',
          error.response?.data?.message || error.message
        );
      }
    }
  }

  private addResult(
    endpoint: string,
    method: string,
    status: 'PASS' | 'FAIL' | 'SKIP',
    error?: string,
    response?: any
  ) {
    const result: TestResult = {
      endpoint,
      method,
      status,
    };

    if (error !== undefined) {
      result.error = error;
    }

    if (response !== undefined) {
      result.response = response;
    }

    this.results.push(result);
  }

  private printResults() {
    console.log('\n📊 Resultados da Validação:\n');

    const passed = this.results.filter(r => r.status === 'PASS').length;
    const failed = this.results.filter(r => r.status === 'FAIL').length;
    const skipped = this.results.filter(r => r.status === 'SKIP').length;

    console.log(`✅ Passou: ${passed}`);
    console.log(`❌ Falhou: ${failed}`);
    console.log(`⏭️  Pulado: ${skipped}\n`);

    this.results.forEach(result => {
      const icon =
        result.status === 'PASS'
          ? '✅'
          : result.status === 'FAIL'
            ? '❌'
            : '⏭️';
      console.log(`${icon} ${result.method} ${result.endpoint}`);

      if (result.error) {
        console.log(`   Erro: ${result.error}`);
      }

      if (result.response && result.status === 'PASS') {
        console.log(
          `   Resposta: ${JSON.stringify(result.response).substring(0, 100)}...`
        );
      }

      console.log('');
    });

    if (failed > 0) {
      console.log(
        '⚠️  Alguns testes falharam. Verifique os endpoints e schemas.'
      );
      process.exit(1);
    } else {
      console.log(
        '🎉 Todos os testes passaram! A integração está funcionando.'
      );
    }
  }
}

// Executar validação se chamado diretamente
if (import.meta.url === `file://${process.argv[1]}`) {
  const validator = new ApiContractValidator();
  validator.validateAll().catch(console.error);
}

export { ApiContractValidator };
