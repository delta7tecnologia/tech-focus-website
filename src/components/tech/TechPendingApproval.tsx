import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Clock, LogOut } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const TechPendingApproval = () => {
  const { signOut, user } = useAuth();

  return (
    <div className="max-w-md mx-auto">
      <Card>
        <CardContent className="py-12 text-center">
          <div className="w-16 h-16 bg-amber-500/15 rounded-full flex items-center justify-center mx-auto mb-4">
            <Clock className="w-8 h-8 text-amber-400" />
          </div>
          <h2 className="text-xl font-semibold text-foreground mb-2">Aguardando Aprovação</h2>
          <p className="text-muted-foreground mb-2">
            Olá, <strong>{user?.user_metadata?.full_name || user?.email}</strong>
          </p>
          <p className="text-muted-foreground mb-6">
            Seu cadastro está pendente de aprovação por um administrador. 
            Você receberá acesso assim que for aprovado.
          </p>
          <Button variant="outline" onClick={signOut}>
            <LogOut className="w-4 h-4 mr-2" />
            Sair
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default TechPendingApproval;
