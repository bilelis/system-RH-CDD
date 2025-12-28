import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { RenewalRequest } from '../lib/mockData';

export function useRenewals() {
    const [renewals, setRenewals] = useState<RenewalRequest[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchRenewals();
    }, []);

    async function fetchRenewals() {
        try {
            const response = await api.getRenewals();

            if (response.success && response.data) {
                const mapped: RenewalRequest[] = response.data.map((item: any) => ({
                    id: item.id,
                    contractId: item.contrat_id,
                    employeeName: item.sal_prenom && item.sal_nom
                        ? `${item.sal_prenom} ${item.sal_nom}`
                        : 'Inconnu',
                    employeeId: item.salarie_id,
                    position: item.sal_mission || 'N/A',
                    currentEndDate: item.contrat_date_fin,
                    requestedEndDate: item.dem_date_souhaitee || item.contrat_date_fin,
                    reason: item.dem_motif || 'N/A',
                    status: item.statut || 'pending',
                    requestDate: item.created_at,
                    reviewedBy: item.reviewed_by,
                    reviewDate: item.reviewed_at,
                    department: item.sal_service_rattachement || 'N/A',
                    comment: item.chef_avis,
                }));
                setRenewals(mapped);
            }
        } catch (err) {
            console.error('Error fetching renewals:', err);
        } finally {
            setLoading(false);
        }
    }

    return { renewals, loading, refresh: fetchRenewals };
}