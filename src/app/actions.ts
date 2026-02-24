// @ts-nocheck
'use server';

import { z } from 'zod';
import { generateSecurePasswordSuggestion } from '@/ai/flows/generate-secure-password-suggestion';

const registerSchema = z.object({
  name: z.string().min(2, { message: 'O nome deve ter pelo menos 2 caracteres.' }),
  email: z.string().email({ message: 'Por favor, insira um e-mail válido.' }),
  password: z.string().min(8, { message: 'A senha deve ter pelo menos 8 caracteres.' }),
  terms: z.literal(true, {
    errorMap: () => ({ message: 'Você deve aceitar os termos e condições.' }),
  }),
});

export async function registerUser(formData: unknown) {
  const validatedFields = registerSchema.safeParse(formData);

  if (!validatedFields.success) {
    return { error: 'Dados inválidos. Por favor, verifique os campos.' };
  }
  
  // Here you would typically save the user to a database.
  // For this example, we'll just simulate a successful registration after a short delay.
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  console.log('Registering user:', validatedFields.data.email);

  return { success: true };
}

export async function suggestPassword() {
  try {
    const result = await generateSecurePasswordSuggestion({});
    return { password: result.password };
  } catch (error) {
    console.error('Error generating password:', error);
    return { error: 'Não foi possível sugerir uma senha. Tente novamente.' };
  }
}
