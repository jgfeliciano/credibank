'use client';

import * as React from 'react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  RefreshCw,
  LoaderCircle,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { calculatePasswordStrength } from '@/lib/utils';
import { registerUser, suggestPassword } from '@/app/actions';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const formSchema = z.object({
  name: z.string().min(2, { message: 'O nome deve ter pelo menos 2 caracteres.' }),
  email: z.string().email({ message: 'Por favor, insira um e-mail válido.' }),
  password: z.string().min(8, { message: 'A senha deve ter pelo menos 8 caracteres.' }),
  terms: z.literal(true, {
    errorMap: () => ({ message: 'Você precisa aceitar os termos e condições.' }),
  }),
});

const BankIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className="h-8 w-8 text-primary"
  >
    <path d="M4.5 3.75a3 3 0 00-3 3v.75h21v-.75a3 3 0 00-3-3h-15z" />
    <path
      fillRule="evenodd"
      d="M22.5 9.75h-21v7.5a3 3 0 003 3h15a3 3 0 003-3v-7.5zm-18 3.75a.75.75 0 01.75-.75h6a.75.75 0 010 1.5h-6a.75.75 0 01-.75-.75zm.75 2.25a.75.75 0 000 1.5h3a.75.75 0 000-1.5h-3z"
      clipRule="evenodd"
    />
  </svg>
);


export function RegisterForm() {
  const [isPending, startTransition] = React.useTransition();
  const [isSuggesting, setIsSuggesting] = React.useState(false);
  const [formSuccess, setFormSuccess] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [passwordStrength, setPasswordStrength] = React.useState({ score: 0, feedback: '' });
  const [showPassword, setShowPassword] = React.useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      terms: false,
    },
  });

  const passwordValue = form.watch('password');

  React.useEffect(() => {
    setPasswordStrength(calculatePasswordStrength(passwordValue));
  }, [passwordValue]);

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    setFormError(null);
    startTransition(async () => {
      const result = await registerUser(values);
      if (result.success) {
        setFormSuccess(true);
      } else {
        setFormError(result.error || 'Ocorreu um erro desconhecido.');
      }
    });
  };
  
  const handleSuggestPassword = async () => {
    setIsSuggesting(true);
    const result = await suggestPassword();
    if (result.password) {
      form.setValue('password', result.password, { shouldValidate: true, shouldDirty: true });
      toast({
        title: "Senha sugerida!",
        description: "Uma senha forte foi gerada e preenchida para você.",
      })
    } else {
      toast({
        variant: 'destructive',
        title: "Erro",
        description: result.error || 'Não foi possível sugerir uma senha. Tente novamente.',
      })
    }
    setIsSuggesting(false);
  };

  const getProgressColor = () => {
    if (passwordStrength.score >= 80) return 'bg-green-500';
    if (passwordStrength.score >= 40) return 'bg-yellow-500';
    if (passwordStrength.score > 0) return 'bg-red-500';
    return 'bg-muted';
  };

  if (formSuccess) {
    return (
      <Card className="w-full max-w-md">
        <CardContent className="p-10 text-center">
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            >
              <CheckCircle2 className="mx-auto h-16 w-16 text-green-500" />
              <h2 className="mt-6 text-2xl font-bold text-foreground">Conta criada com sucesso!</h2>
              <p className="mt-2 text-muted-foreground">
                Bem-vindo(a) ao CrediBank. Você agora faz parte do futuro financeiro.
              </p>
              <Button className="mt-8 w-full bg-accent text-accent-foreground hover:bg-accent/90" onClick={() => {
                setFormSuccess(false);
                form.reset();
              }}>
                Criar outra conta
              </Button>
            </motion.div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md shadow-2xl shadow-primary/10">
      <CardHeader className="text-center">
        <div className="mx-auto mb-2 flex items-center justify-center rounded-full bg-primary/10 p-3">
          <BankIcon />
        </div>
        <CardTitle className="text-3xl font-bold">Crie sua conta CrediBank</CardTitle>
        <CardDescription>Rápido, fácil e seguro. Junte-se a nós.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome completo</FormLabel>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <FormControl>
                      <Input placeholder="Seu nome" className="pl-10" {...field} />
                    </FormControl>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Seu melhor e-mail</FormLabel>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <FormControl>
                      <Input type="email" placeholder="email@exemplo.com" className="pl-10" {...field} />
                    </FormControl>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Crie uma senha</FormLabel>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <FormControl>
                      <Input type={showPassword ? 'text' : 'password'} placeholder="••••••••" className="pl-10 pr-10" {...field} />
                    </FormControl>
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 transform p-1 text-muted-foreground hover:text-foreground"
                        aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                      >
                        {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                  </div>
                   <FormMessage />
                </FormItem>
              )}
            />
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-muted-foreground">Força da senha: {passwordStrength.feedback}</span>
                <Button
                  type="button"
                  variant="link"
                  className="h-auto p-0 text-sm text-primary hover:text-primary/80"
                  onClick={handleSuggestPassword}
                  disabled={isSuggesting}
                >
                  {isSuggesting ? (
                    <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <RefreshCw className="mr-2 h-4 w-4" />
                  )}
                  Sugerir senha
                </Button>
              </div>
              <Progress value={passwordStrength.score} className="h-2 [&>div]:transition-all [&>div]:duration-300" indicatorClassName={getProgressColor()} />
            </div>

            <FormField
              control={form.control}
              name="terms"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                  <FormControl>
                    <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>
                      Eu li e aceito os{' '}
                      <a href="#" className="font-medium text-primary underline-offset-4 hover:underline">
                        Termos de Serviço
                      </a> e a{' '}
                      <a href="#" className="font-medium text-primary underline-offset-4 hover:underline">
                        Política de Privacidade
                      </a>.
                    </FormLabel>
                     <FormMessage />
                  </div>
                </FormItem>
              )}
            />

            {formError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Erro no Cadastro</AlertTitle>
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            )}

            <Button type="submit" className="w-full bg-accent text-accent-foreground hover:bg-accent/90" disabled={isPending}>
              {isPending && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
              Criar conta
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
