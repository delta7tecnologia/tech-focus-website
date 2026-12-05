import React from 'react';
import ItSupportProposals from '@/components/tech/it-support/ItSupportProposals';

const AdminItSupportProposals: React.FC = () => (
  <div className="space-y-6">
    <div>
      <h2 className="text-2xl font-bold text-foreground">Propostas Suporte TI</h2>
      <p className="text-muted-foreground">Contratos mensais de suporte técnico — geração rápida com modelo Premium ou Editorial.</p>
    </div>
    <ItSupportProposals />
  </div>
);

export default AdminItSupportProposals;
