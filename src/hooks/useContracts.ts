import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { Contract } from '../lib/mockData';

export function useContracts() {
    const [contracts, setContracts] = useState<Contract[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchContracts();
    }, []);

    async function fetchContracts() {
        try {
            const response = await api.getContracts();

            if (response.success && response.data) {
                const mapped: Contract[] = response.data.map((item: any) => ({
                    id: item.id,
                    employeeName: item.sal_prenom && item.sal_nom
                        ? `${item.sal_prenom} ${item.sal_nom}`
                        : 'Inconnu',
                    employeeId: item.salarie_id,
                    position: item.sal_mission || 'N/A',
                    startDate: item.contrat_date_debut,
                    endDate: item.contrat_date_fin,
                    status: item.contrat_statut_signature ? 'active' : 'draft',
                    signed: item.contrat_statut_signature,
                    department: item.sal_service_rattachement || 'N/A',
                    pdfUrl: item.pdf_url,
                }));
                setContracts(mapped);
            }
        } catch (err) {
            console.error('Error fetching contracts:', err);
        } finally {
            setLoading(false);
        }
    }

    return { contracts, loading, refresh: fetchContracts };
}
