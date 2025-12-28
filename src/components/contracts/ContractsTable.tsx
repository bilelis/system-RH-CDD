import { Contract } from '../../lib/mockData';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Eye, Edit, FileText } from 'lucide-react';

interface ContractsTableProps {
  contracts: Contract[];
  showActions?: boolean;
  accentColor?: string;
}

export function ContractsTable({ contracts, showActions = false, accentColor = 'blue' }: ContractsTableProps) {
  const getStatusBadge = (status: string, signed: boolean) => {
    if (!signed) {
      return <Badge variant="secondary">Non signé</Badge>;
    }

    switch (status) {
      case 'active':
        return <Badge variant="default">Actif</Badge>;
      case 'expired':
        return <Badge variant="destructive">Expiré</Badge>;
      case 'draft':
        return <Badge variant="secondary">Brouillon</Badge>;
      case 'renewed':
        return <Badge variant="default">Renouvelé</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ID Contrat</TableHead>
            <TableHead>Nom du salarié</TableHead>
            <TableHead>Poste</TableHead>
            <TableHead>Département</TableHead>
            <TableHead>Date de début</TableHead>
            <TableHead>Date de fin</TableHead>
            <TableHead>Statut</TableHead>
            {showActions && <TableHead>Actions</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {contracts.map((contract) => (
            <TableRow key={contract.id}>
              <TableCell className="text-gray-900">{contract.id}</TableCell>
              <TableCell>
                <div>
                  <p className="text-gray-900">{contract.employeeName}</p>
                  <p className="text-sm text-gray-600">{contract.employeeId}</p>
                </div>
              </TableCell>
              <TableCell className="text-gray-900">{contract.position}</TableCell>
              <TableCell>
                <Badge variant="secondary">{contract.department}</Badge>
              </TableCell>
              <TableCell className="text-gray-600">
                {new Date(contract.startDate).toLocaleDateString('fr-FR')}
              </TableCell>
              <TableCell className="text-gray-600">
                {new Date(contract.endDate).toLocaleDateString('fr-FR')}
              </TableCell>
              <TableCell>
                {getStatusBadge(contract.status, contract.signed)}
              </TableCell>
              {showActions && (
                <TableCell>
                  <div className="flex items-center space-x-2">
                    <Button size="sm" variant="ghost">
                      <Eye className="w-4 h-4" />
                    </Button>
                    {contract.pdfUrl && (
                      <Button size="sm" variant="ghost" onClick={() => window.open(contract.pdfUrl, '_blank')}>
                        <FileText className="w-4 h-4" />
                      </Button>
                    )}
                    {!contract.signed && (
                      <Button size="sm" variant="ghost">
                        <Edit className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
