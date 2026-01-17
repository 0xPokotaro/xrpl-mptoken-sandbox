import { z } from "zod";

/**
 * Zodスキーマを使用したバリデーション関数
 * TanStack Formのvalidators.onChangeと互換性があります
 */
export function zodValidator<T>(
  schema: z.ZodType<T>,
  options?: {
    allowEmpty?: boolean;
  },
) {
  return ({ value }: { value: T | undefined }) => {
    // 空値を許可する場合
    if (options?.allowEmpty) {
      if (value === undefined || value === null) return undefined;
      if (typeof value === "string" && value.trim() === "") return undefined;
    }

    const result = schema.safeParse(value);
    return result.success ? undefined : result.error.issues[0]?.message;
  };
}

/**
 * ネストされたフィールド用のバリデーション関数
 */
export function zodNestedValidator<T>(
  parentSchema: z.ZodObject<any>,
  fieldPath: string,
  options?: {
    allowEmpty?: boolean;
  },
) {
  return ({ value }: { value: T | undefined }) => {
    // 空値を許可する場合
    if (options?.allowEmpty && !value) return undefined;

    // 親スキーマの検証
    if (!parentSchema || !parentSchema._def) return undefined;

    // ネストされたフィールドスキーマの取得
    const pathParts = fieldPath.split(".");
    let fieldSchema: any = parentSchema;

    for (const part of pathParts) {
      if (!fieldSchema || !("shape" in fieldSchema)) return undefined;
      fieldSchema = (fieldSchema.shape as any)?.[part];
      if (!fieldSchema) return undefined;
    }

    if (!fieldSchema) return undefined;

    const result = fieldSchema.safeParse(value);
    return result.success ? undefined : result.error.issues[0]?.message;
  };
}

/**
 * 簡易バリデーション関数（カスタムメッセージ用）
 */
export function simpleValidator<T = unknown>(
  validate: (value: T | undefined) => boolean,
  errorMessage: string,
) {
  return ({ value }: { value: unknown }) => {
    return validate(value as T | undefined) ? undefined : errorMessage;
  };
}
