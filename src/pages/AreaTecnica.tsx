import React, { useState } from 'react';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/WhatsAppButton';
import PageTransition from '@/components/PageTransition';
import SEOHead from '@/components/SEOHead';
import Breadcrumbs from '@/components/Breadcrumbs';
import { useAuth } from '@/contexts/AuthContext';
import TechLogin from '@/components/tech/TechLogin';
import TechFileManager from '@/components/tech/TechFileManager';
import TechPendingApproval from '@/components/tech/TechPendingApproval';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Loader2 } from 'lucide-react';
import { useTemaAreaTecnica } from '@/components/site/tema';

const AreaTecnica = () => {
  useTemaAreaTecnica();
  const { user, loading: authLoading } = useAuth();

  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ['tech-profile', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user!.id)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const { data: isAdmin } = useQuery({
    queryKey: ['is-admin', user?.id],
    queryFn: async () => {
      const { data } = await supabase.rpc('has_role', { _user_id: user!.id, _role: 'admin' });
      return data as boolean;
    },
    enabled: !!user,
  });

  const isApproved = profile?.is_approved || isAdmin;
  const isLoading = authLoading || (user && profileLoading);

  return (
    <PageTransition>
      <div className="min-h-screen bg-d7-bg">
        <SEOHead
          title="Área Técnica | Delta7 Tecnologia"
          description="Área restrita para técnicos da Delta7 Tecnologia. Acesse documentos, manuais e ferramentas internas."
        />
        <Navigation />

        <section className="bg-d7-bg pb-10 pt-[104px] font-inter text-d7-fg">
          <div className="mx-auto max-w-[1180px] px-4 sm:px-6">
            <Breadcrumbs items={[{ label: 'Área Técnica' }]} />
            <h1 className="mb-2 text-4xl font-extrabold tracking-tight">Área <span className="text-d7-orange">Técnica</span></h1>
            <p className="text-lg text-d7-soft">Acesso restrito para técnicos autorizados.</p>
          </div>
        </section>

        <div className="bg-d7-bg font-inter text-foreground">
        <div className="max-w-7xl mx-auto min-h-[50vh] px-4 sm:px-6 lg:px-8 py-12">
          {isLoading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-d7-orange" />
            </div>
          ) : !user ? (
            <TechLogin />
          ) : !isApproved ? (
            <TechPendingApproval />
          ) : (
            <TechFileManager />
          )}
        </div>
        </div>

        <Footer />
        <WhatsAppButton />
      </div>
    </PageTransition>
  );
};

export default AreaTecnica;
