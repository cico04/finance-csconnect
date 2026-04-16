import { useState } from 'react';
import { AppSettings, Transaction } from '@/types/finance';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import {
  User, Palette, DollarSign, Calendar, EyeOff, Bell, Shield, Download, Info, Lock, KeyRound, LogOut,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';

interface SettingsProps {
  settings: AppSettings;
  onUpdate: (updates: Partial<AppSettings>) => void;
  transactions: Transaction[];
}

export default function Settings({ settings, onUpdate, transactions }: SettingsProps) {
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const { signOut, resetPassword, user } = useAuth();

  const handleExportCSV = () => {
    const headers = 'Tipo,Descrição,Valor,Vencimento,Status,Categoria\n';
    const rows = transactions
      .filter(t => t.status !== 'excluido')
      .map(t => `${t.type},${t.description},${t.amount},${t.dueDate},${t.status},${t.categoryId}`)
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `financeiro_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Dados exportados com sucesso!');
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(transactions.filter(t => t.status !== 'excluido'), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Backup realizado com sucesso!');
  };

  const handleSetPin = () => {
    if (pin.length === 4) {
      onUpdate({ pinEnabled: true, pin });
      setShowPin(false);
      setPin('');
      toast.success('PIN configurado!');
    } else {
      toast.error('O PIN deve ter 4 dígitos');
    }
  };

  const handleChangePassword = async () => {
    if (!user?.email) return;
    const { error } = await resetPassword(user.email);
    if (error) {
      toast.error(error);
    } else {
      toast.success('Link para trocar a senha enviado para seu e-mail!');
    }
  };

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <div className="space-y-4 pb-24">
      {/* Dados da conta */}
      <Card className="border-none shadow-sm">
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center gap-2 mb-2">
            <User className="w-4 h-4 text-primary" />
            <h3 className="text-sm font-semibold">Dados da Conta</h3>
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Nome do usuário</label>
            <Input
              value={settings.userName}
              onChange={e => onUpdate({ userName: e.target.value })}
              className="mt-1 bg-background border-none"
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground">E-mail</label>
            <Input value={user?.email || ''} disabled className="mt-1 bg-muted border-none" />
          </div>
        </CardContent>
      </Card>

      {/* Alterar senha */}
      <Card className="border-none shadow-sm">
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center gap-2 mb-2">
            <KeyRound className="w-4 h-4 text-primary" />
            <h3 className="text-sm font-semibold">Alterar Senha</h3>
          </div>
          <p className="text-xs text-muted-foreground">
            Enviaremos um link de verificação para seu e-mail para alterar a senha.
          </p>
          <Button variant="outline" className="w-full" onClick={handleChangePassword}>
            Enviar link de alteração
          </Button>
        </CardContent>
      </Card>

      {/* Aparência */}
      <Card className="border-none shadow-sm">
        <CardContent className="p-4 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <Palette className="w-4 h-4 text-primary" />
            <h3 className="text-sm font-semibold">Aparência</h3>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">Tema escuro</span>
            <Switch
              checked={settings.theme === 'dark'}
              onCheckedChange={checked => onUpdate({ theme: checked ? 'dark' : 'light' })}
            />
          </div>
        </CardContent>
      </Card>

      {/* Moeda e formato */}
      <Card className="border-none shadow-sm">
        <CardContent className="p-4 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="w-4 h-4 text-primary" />
            <h3 className="text-sm font-semibold">Moeda e Formato</h3>
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Moeda</label>
            <select
              value={settings.currency}
              onChange={e => onUpdate({ currency: e.target.value as AppSettings['currency'] })}
              className="w-full mt-1 h-10 rounded-lg bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="BRL">R$ - Real Brasileiro</option>
              <option value="USD">US$ - Dólar Americano</option>
              <option value="EUR">€ - Euro</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Formato de data</label>
            <select
              value={settings.dateFormat}
              onChange={e => onUpdate({ dateFormat: e.target.value as AppSettings['dateFormat'] })}
              className="w-full mt-1 h-10 rounded-lg bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="dd/MM/yyyy">DD/MM/AAAA</option>
              <option value="MM/dd/yyyy">MM/DD/AAAA</option>
              <option value="yyyy-MM-dd">AAAA-MM-DD</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Privacidade */}
      <Card className="border-none shadow-sm">
        <CardContent className="p-4 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <EyeOff className="w-4 h-4 text-primary" />
            <h3 className="text-sm font-semibold">Privacidade</h3>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">Ocultar valores no dashboard</span>
            <Switch
              checked={settings.hideValues}
              onCheckedChange={checked => onUpdate({ hideValues: checked })}
            />
          </div>
        </CardContent>
      </Card>

      {/* Notificações */}
      <Card className="border-none shadow-sm">
        <CardContent className="p-4 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <Bell className="w-4 h-4 text-primary" />
            <h3 className="text-sm font-semibold">Notificações</h3>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">Ativar notificações</span>
            <Switch
              checked={settings.notifications}
              onCheckedChange={checked => onUpdate({ notifications: checked })}
            />
          </div>
        </CardContent>
      </Card>

      {/* Segurança */}
      <Card className="border-none shadow-sm">
        <CardContent className="p-4 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <Shield className="w-4 h-4 text-primary" />
            <h3 className="text-sm font-semibold">Segurança</h3>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">PIN de acesso</span>
            <Switch
              checked={settings.pinEnabled}
              onCheckedChange={checked => {
                if (checked) setShowPin(true);
                else onUpdate({ pinEnabled: false, pin: undefined });
              }}
            />
          </div>
          {showPin && (
            <div className="flex gap-2">
              <Input
                type="password"
                maxLength={4}
                placeholder="4 dígitos"
                value={pin}
                onChange={e => setPin(e.target.value.replace(/\D/g, ''))}
                className="bg-background border-none"
              />
              <Button size="sm" onClick={handleSetPin}>
                <Lock className="w-4 h-4" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Backup */}
      <Card className="border-none shadow-sm">
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center gap-2 mb-2">
            <Download className="w-4 h-4 text-primary" />
            <h3 className="text-sm font-semibold">Backup e Exportação</h3>
          </div>
          <Button variant="outline" className="w-full" onClick={handleExportCSV}>
            Exportar CSV
          </Button>
          <Button variant="outline" className="w-full" onClick={handleExportJSON}>
            Backup JSON
          </Button>
        </CardContent>
      </Card>

      {/* Sobre */}
      <Card className="border-none shadow-sm">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <Info className="w-4 h-4 text-primary" />
            <h3 className="text-sm font-semibold">Sobre</h3>
          </div>
          <p className="text-xs text-muted-foreground">CS Connect - Gestão Financeira v1.0</p>
          <p className="text-xs text-muted-foreground mt-1">Soluções e Conexões de Tecnologia</p>
        </CardContent>
      </Card>

      {/* Sair */}
      <Card className="border-none shadow-sm">
        <CardContent className="p-4">
          <Button variant="destructive" className="w-full" onClick={handleSignOut}>
            <LogOut className="w-4 h-4 mr-2" />
            Sair da Conta
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
