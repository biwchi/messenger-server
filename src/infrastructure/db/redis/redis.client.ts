import { RedisClient } from 'bun';

type ObjectValue = Record<string, unknown>

export class RedisClientService {
  public readonly client = new RedisClient(Bun.env.REDIS_URL)

  public async getObject<T extends ObjectValue = ObjectValue>(key: string): Promise<T | null> {
    const raw = await this.client.get(key)

    if (!raw) {
      return null
    }

    try {
      return JSON.parse(raw) as T
    }
    catch (e) {
      return null
    }
  }

  public async setObject(key: string, value: ObjectValue, ttl?: number): Promise<void> {
    if (ttl) {
      await this.client.set(key, JSON.stringify(value), 'PX', ttl)
    }
    else {
      await this.client.set(key, JSON.stringify(value))
    }
  }
}

export const redis = new RedisClientService()