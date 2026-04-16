import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';
import { Mail, Lock, User, Eye, EyeOff } from 'lucide-react';
import logo from '@/assets/logo.png';

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const { signIn, signUp, resetPassword } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (isLogin) {
      const { error } = await signIn(email, password);
      if (error === 'INACTIVE') {
        toast.error('Entre em contato com o suporte!');
      } else if (error) {
        toast.error('E-mail ou senha inválidos');
      } else {
        navigate('/');
      }
    } else {
      if (!fullName.trim()) {
        toast.error('Informe seu nome');
        setLoading(false);
        return;
      }
      const { error } = await signUp(email, password, fullName);
      if (error) {
        toast.error(error);
      } else {
        toast.success('Conta criada! Verifique seu e-mail para confirmar.');
        setIsLogin(true);
      }
    }
    setLoading(false);
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error('Informe seu e-mail');
      return;
    }
    setLoading(true);
    const { error } = await resetPassword(email);
    if (error) {
      toast.error(error);
    } else {
      toast.success('Link de recuperação enviado para seu e-mail!');
      setShowForgot(false);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center space-y-2">
          <img src={logo} alt="CS Connect" className="h-16 w-auto mx-auto rounded-lg" />
          <h1 className="text-xl font-bold text-foreground">CS Connect Finanças</h1>
          <p className="text-xs text-muted-foreground">Soluções e Conexões de Tecnologia</p>
        </div>

        <Card className="border-none shadow-lg">
          <CardContent className="p-6">
            {showForgot ? (
              <form onSubmit={handleForgotPassword} className="space-y-4">
                <h2 className="text-lg font-semibold text-center">Recuperar Senha</h2>
                <p className="text-xs text-muted-foreground text-center">
                  Informe seu e-mail para receber o link de recuperação
                </p>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="email"
                    placeholder="Seu e-mail"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? 'Enviando...' : 'Enviar Link'}
                </Button>
                <button
                  type="button"
                  onClick={() => setShowForgot(false)}
                  className="w-full text-xs text-primary hover:underline"
                >
                  Voltar ao login
                </button>
              </form>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="text-lg font-semibold text-center">
                  {isLogin ? 'Entrar' : 'Criar Conta'}
                </h2>

                {!isLogin && (
                  <div className="relative">
                    <User className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input
                      type="text"
                      placeholder="Nome completo"
                      value={fullName}
                      onChange={e => setFullName(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                )}

                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="email"
                    placeholder="E-mail"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>

                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Senha"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="pl-10 pr-10"
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-muted-foreground"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {isLogin && (
                  <button
                    type="button"
                    onClick={() => setShowForgot(true)}
                    className="text-xs text-primary hover:underline w-full text-right"
                  >
                    Esqueci minha senha
                  </button>
                )}

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? 'Aguarde...' : isLogin ? 'Entrar' : 'Criar Conta'}
                </Button>

                <button
                  type="button"
                  onClick={() => setIsLogin(!isLogin)}
                  className="w-full text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  {isLogin ? 'Não tem conta? Criar agora' : 'Já tem conta? Entrar'}
                </button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
