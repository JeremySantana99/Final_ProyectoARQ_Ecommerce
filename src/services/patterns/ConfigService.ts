// Singleton Pattern Implementation
class ConfigService {
  private static instance: ConfigService;
  private config: Map<string, string>;

  private constructor() {
    this.config = new Map();
    this.loadEnvironmentVariables();
  }

  public static getInstance(): ConfigService {
    if (!ConfigService.instance) {
      ConfigService.instance = new ConfigService();
    }
    return ConfigService.instance;
  }

  private loadEnvironmentVariables(): void {
    // Load environment variables
    this.config.set('SUPABASE_URL', import.meta.env.VITE_SUPABASE_URL || '');
    this.config.set('SUPABASE_ANON_KEY', import.meta.env.VITE_SUPABASE_ANON_KEY || '');
    this.config.set('STRIPE_PUBLISHABLE_KEY', import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '');
    this.config.set('APP_URL', import.meta.env.VITE_APP_URL || 'http://localhost:5173');
  }

  public get(key: string): string | undefined {
    return this.config.get(key);
  }

  public set(key: string, value: string): void {
    this.config.set(key, value);
  }

  public getRequired(key: string): string {
    const value = this.config.get(key);
    if (!value) {
      throw new Error(`Required configuration key '${key}' is missing`);
    }
    return value;
  }

  public isProduction(): boolean {
    return import.meta.env.PROD;
  }

  public isDevelopment(): boolean {
    return import.meta.env.DEV;
  }
}

export default ConfigService;