import { jsPDF } from 'jspdf';
import { supabase } from './supabase';

export interface ContractData {
    employeeName: string;
    employeeId: string; // Matricule
    position: string;
    department: string;
    startDate: string;
    endDate: string;
    salary?: string;
}

export const generateAndSaveContract = async (data: ContractData) => {
    // 1. Generate PDF
    const doc = new jsPDF();

    doc.setFontSize(22);
    doc.text('CONTRAT DE TRAVAIL À DURÉE DÉTERMINÉE', 105, 20, { align: 'center' });

    doc.setFontSize(12);
    doc.text(`Entre les soussignés :`, 20, 40);
    doc.text(`La société CONGELEM, dont le siège social est situé à Paris,`, 20, 50);
    doc.text(`Ci-après dénommée "L'Employeur",`, 20, 60);

    doc.text(`Et :`, 20, 80);
    doc.text(`M./Mme ${data.employeeName}, Matricule: ${data.employeeId}`, 20, 90);
    doc.text(`Ci-après dénommé(e) "Le Salarié",`, 20, 100);

    doc.text(`Il a été convenu ce qui suit :`, 20, 120);

    doc.text(`Article 1 - Engagement`, 20, 130);
    doc.text(`Le Salarié est engagé en qualité de ${data.position} au sein du département ${data.department}.`, 20, 140);

    doc.text(`Article 2 - Durée`, 20, 160);
    doc.text(`Le présent contrat est conclu pour une durée déterminée du ${data.startDate} au ${data.endDate}.`, 20, 170);

    doc.text(`Article 3 - Rémunération`, 20, 190);
    doc.text(`Le Salarié percevra une rémunération brute mensuelle de ${data.salary || '___________'} euros.`, 20, 200);

    doc.text(`Fait à Paris, le ${new Date().toLocaleDateString()}`, 20, 230);

    doc.text(`L'Employeur`, 40, 250);
    doc.text(`Le Salarié`, 140, 250);

    const pdfBlob = doc.output('blob');

    // 2. Upload to Supabase Storage
    const fileName = `contract_${data.employeeId}_${Date.now()}.pdf`;
    const { data: uploadData, error: uploadError } = await supabase.storage
        .from('contracts')
        .upload(fileName, pdfBlob, {
            contentType: 'application/pdf',
            upsert: false
        });

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabase.storage
        .from('contracts')
        .getPublicUrl(fileName);

    // 3. Insert into Database
    // First ensure employee exists or create one (simplified logic)
    let employeeUuid;

    // Check if employee exists by email or matricule? 
    // We don't have email in the form, only matricule/name.
    // We'll search by Name for this demo or just create a new entry every time?
    // Let's try to search by generic field or create.
    // Ideally we should have an Employee selection step. 
    // For now, we will create a NEW employee entry for the contract if we can't match easily, 
    // OR we just insert into 'employees' table blindly.

    // To avoid complexity, let's create a new employee record representing this person.
    const { data: empData, error: empError } = await supabase
        .from('salarie')
        .insert({
            sal_prenom: data.employeeName.split(' ')[0],
            sal_nom: data.employeeName.split(' ').slice(1).join(' '),
            email: `${data.employeeName.replace(/\s+/g, '.').toLowerCase()}@congelem.fr`, // Mock email generation
            sal_mission: data.position,
            sal_service_rattachement: data.department
        })
        .select()
        .single();

    // Note: if employee exists with same email, unique constraint might fail.
    // In that case we should fetch the existing one.
    if (empError) {
        // If unique violation (likely email), try fetching
        const { data: existingEmp } = await supabase
            .from('salarie')
            .select('id')
            .ilike('email', `${data.employeeName.replace(/\s+/g, '.').toLowerCase()}@congelem.fr`)
            .single();

        if (existingEmp) {
            employeeUuid = existingEmp.id;
        } else {
            throw empError;
        }
    } else {
        employeeUuid = empData.id;
    }

    // Insert contract
    const { data: contractData, error: contractError } = await supabase
        .from('contrat')
        .insert({
            salarie_id: employeeUuid,
            contrat_date_debut: data.startDate,
            contrat_date_fin: data.endDate,
            contrat_type: 'CDD',
            contrat_salaire: data.salary ? parseFloat(data.salary) : null,
            pdf_url: publicUrl,
            contrat_statut_signature: false
        })
        .select()
        .single();

    if (contractError) throw contractError;

    // 4. Send Email via Serverless Function
    // We will call the API endpoint we are about to create.
    await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            to: `${data.employeeName.replace(/\s+/g, '.').toLowerCase()}@congelem.fr`,
            subject: 'Votre contrat de travail',
            pdfUrl: publicUrl,
            employeeName: data.employeeName
        })
    });

    return contractData;
};
